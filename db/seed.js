const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { getDb, closeDb, DEFAULT_DISPLAY_CONFIG } = require('./database');
const NepalArea = require('../public/js/nepal-area');

function seed() {
  const db = getDb();

  console.log('Seeding Baireni Land Pooling offline SQLite database...');

  // Clear existing data in dependency-safe order for idempotent re-seeding
  db.exec(`
    PRAGMA foreign_keys = OFF;
    DELETE FROM custom_entries;
    DELETE FROM custom_sections;
    DELETE FROM contribution_rules;
    DELETE FROM financial_records;
    DELETE FROM land_parcels;
    DELETE FROM project_profile;
    DELETE FROM bookmarks;
    DELETE FROM grievances;
    DELETE FROM sessions;
    DELETE FROM committee_members;
    DELETE FROM committees;
    DELETE FROM gallery_photos;
    DELETE FROM documents;
    DELETE FROM notices;
    DELETE FROM progress_items;
    DELETE FROM workflow_steps;
    DELETE FROM infrastructure;
    DELETE FROM land_use;
    DELETE FROM core_stats;
    DELETE FROM site_settings;
    DELETE FROM users;
    DELETE FROM sqlite_sequence;
    PRAGMA foreign_keys = ON;
  `);

  // 1. USERS
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, phone, ward_no, kitta_no, role, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)
  `);
  const adminHash = bcrypt.hashSync('Admin@Baireni2083', 10);
  const citizenHash = bcrypt.hashSync('Citizen@2083', 10);

  const adminRes = insertUser.run(
    'आयोजना प्रमुख (Admin)',
    'admin@baireni.gov.np',
    adminHash,
    '+977 9856043491',
    '10',
    '',
    'admin'
  );
  const citizenRes = insertUser.run(
    'राम बहादुर दरै',
    'citizen@baireni.gov.np',
    citizenHash,
    '+977 9846123456',
    '10',
    '142',
    'user'
  );
  const citizenId = Number(citizenRes.lastInsertRowid);

  // 2. SITE SETTINGS
  const settingsData = [
    ['gov_title', 'नेपाल सरकार | गण्डकी प्रदेश | व्यास नगरपालिका (दमौली, तनहुँ)', 'Government of Nepal | Gandaki Province | Vyas Municipality (Damauli, Tanahun)'],
    ['site_title', 'बैरेनी जग्गा एकीकरण आयोजना', 'Baireni Land Pooling Project'],
    ['site_subtitle', 'बैरेनी जग्गा एकीकरण आयोजना (प्रथम चरण) | व्यास-१०, तनहुँ', 'Baireni Land Pooling Project (Phase - I) | Vyas-10, Tanahun'],
    ['municipality_name', 'व्यास नगरपालिका, नगर कार्यपालिकाको कार्यालय', 'Vyas Municipality, Office of the Municipal Executive'],
    ['address', 'बैरेनी, व्यास नगरपालिका-१०, तनहुँ, गण्डकी प्रदेश', 'Baireni, Vyas Municipality-10, Tanahun, Gandaki Province'],
    ['piu_office', 'आयोजना कार्यान्वयन इकाई (PIU) फिल्ड कार्यालय', 'Project Implementation Unit (PIU) Field Office'],
    ['piu_address', 'बैरेनी, व्यास नगरपालिका वडा नं. १०, तनहुँ (व्यास मार्ग, भोर्लेटार चोकबाट उत्तर करिब ४ कि.मी.)', 'Baireni, Vyas Municipality Ward No. 10, Tanahun (Vyas Marg, approx. 4 km north of Bhorletar Chowk)'],
    ['mun_address', 'दमौली बजार, तनहुँ जिल्ला, गण्डकी प्रदेश, नेपाल', 'Damauli Bazaar, Tanahun District, Gandaki Province, Nepal'],
    ['phone_mun', '०६५-५६०१६६, ०६५-५६०६३२', '065-560166, 065-560632'],
    ['fax_mun', '०६५-५६०२३३', '065-560233'],
    ['phone_piu', '+९७७ ९८५६०४३४९१, +९७७ ९८४०२४५२२५', '+977 9856043491, +977 9840245225'],
    ['email_mun', 'info@vyasmun.gov.np', 'info@vyasmun.gov.np'],
    ['email_piu', 'bairenilandpoolingproject@gmail.com', 'bairenilandpoolingproject@gmail.com'],
    ['office_hours', 'आइत–बिही: बिहान १०:०० – साँझ ५:०० | शुक्रबार: १०:०० – ३:००', 'Sun–Thu: 10:00 AM – 5:00 PM | Friday: 10:00 AM – 3:00 PM'],
    ['hero_badge', 'गण्डकी प्रदेशकै पहिलो स्थानीय तह स्तरीय आयोजना', 'First Municipality-Led Land Pooling Project in Gandaki Province'],
    ['hero_title', 'दिगो, सुरक्षित, समावेशी र व्यवस्थित शहरी विकासतर्फ व्यास नगरपालिकाको प्रयोग', 'Vyas Municipality\'s Initiative Toward Sustainable, Safe & Planned Urban Development'],
    ['hero_subtitle', 'व्यास नगरपालिका–१०, बैरेनी — दमौली भोर्लेटार चोकबाट व्यास मार्गमा करिब ४ कि.मी.को दुरीमा अवस्थित।', 'Baireni, Vyas Municipality–10, Tanahun — approx. 4 km north of Damauli (Bhorletar Chowk) along Vyas Marg.'],
    ['ticker_text', '★ बैरेनी जग्गा एकीकरण आयोजना: २६२-९-१-० रोपनीमा ४,१९१ मि. कालोपत्रे सडक, ७,४२८ मि. खानेपानी सञ्जाल र रु. ३ करोडको DUDBC पार्क पूर्वाधार निर्माण।   ★ नापी तथा मालपोत कार्यालयबाट स्रेस्ता मिलान गरी २३१ परिवारलाई जग्गा फिर्ता तथा लालपुर्जा वितरणको प्रक्रिया अन्तिम चरणमा।   ★ काठमाडौँ उपत्यका बाहिर स्थानीय तहद्वारा आफ्नै स्वामित्वमा सञ्चालित गण्डकी प्रदेशकै पहिलो नमुना आयोजना।', '★ Baireni Land Pooling Project: 4,191m blacktopped roads, 7,428m HDPE water network & NPR 3 Cr DUDBC park infrastructure across 262-9-1-0 Ropani.   ★ Cadastral record reconciliation for plot return & Lalpurja distribution to 231 families is in final stage.   ★ First municipality-owned land pooling model outside Kathmandu Valley & in Gandaki Province.'],
    ['status_banner_title', 'वर्तमान अवस्था: जग्गा फिर्ता चरण, पूर्वाधार निर्माण करिब सम्पन्न', 'Current Status: Land Return Phase & Infrastructure Near Completion'],
    ['status_banner_body', 'बैरेनी जग्गा एकीकरण आयोजनामा ४,१९१ मि. सडक, ढल, ७,४२८ मि. खानेपानी तथा विद्युतीकरण कार्य करिब सम्पन्न चरणमा छ। स्वीकृत चक्लाबन्दी नक्सा अनुसार नापी र मालपोत कार्यालयबाट स्रेस्ता मिलान गरी २३१ लाभग्राही परिवारलाई विकसित घडेरी तथा लालपुर्जा हस्तान्तरणको प्रक्रिया जारी छ।', 'Infrastructure works (4,191m roads, drains, 7,428m HDPE water & electrification) are near completion, and cadastral reconciliation is underway for returning developed plots and Lalpurja titles to 231 beneficiary families.'],
    ['gazette_date', '२०७८ फागुन ०२', 'Feb 14, 2022 (2078 Falgun 02 BS)'],
    ['total_cost', 'रु. ९,६२,४८,५२२.२१ (९.६२ करोड)', 'NPR 96,248,522.21 (NPR 9.62 Cr)'],
    ['total_area', '२६२-९-१-० रोपनी (१,३३,५८२.२१ व.मि.)', '262-9-1-0 Ropani (133,582.21 sq.m.)'],
    ['beneficiaries', '२३१ परिवार (३४७ साबिक कित्ता)', '231 Families (from 347 Original Parcels)'],
    ['road_length', '४,१९१ मिटर (८, ७, ६ र ४ मि.)', '4,191 meters (8m, 7m, 6m & 4m)'],
    ['park_investment', 'रु. ३ करोड (DUDBC कास्की)', 'NPR 3 Crore (DUDBC Kaski)'],
    ['phase2_area', '१,५३६ रोपनी (दोस्रो चरण, वडा १०)', '1,536 Ropani (Phase II, Ward 10)'],
    ['manhungkot_area', '७०० रोपनी (पर्यटकीय ग्राम, वडा ५)', '700 Ropani (Tourist Village, Ward 5)'],
    ['financial_model', 'व्यास न.पा. (३०% बिँज पूँजी), नगर विकास कोष ऋण (७०%)', 'Vyas Municipality (30% seed capital), Town Development Fund Loan (70%)'],
    ['technical_partner', 'NSET नेपाल तथा देको-मिवा-ईतापाके भक्तपुर', 'NSET Nepal & Deko-Miwa-Itapake Bhaktapur'],
    ['map_lat', '27.9972881', '27.9972881'],
    ['map_lng', '84.2539553', '84.2539553'],
    ['map_link', 'https://maps.app.goo.gl/1mKsbAi3sd88psxE6', 'https://maps.app.goo.gl/1mKsbAi3sd88psxE6'],
    ['boundary_east', 'व्यास मार्गदेखि करिब ५० मिटर भित्र', 'Approx. 50 meters inward from Vyas Marg'],
    ['boundary_west', 'मादी नदी कटानको माथिल्लो डिल', 'Upper ridge formed by Madi River bank'],
    ['boundary_north', 'बोटेनी खोल्सी', 'Boteni Kholsi (Stream)'],
    ['boundary_south', 'बोटे गाउँ जाने ९ मिटर पक्की सडक', '9m paved road leading to Bote Gaun'],
    ['mit_badge', 'अन्तर्राष्ट्रिय प्राज्ञिक अनुसन्धान', 'International Academic Research'],
    ['mit_title', 'Massachusetts Institute of Technology (MIT) द्वारा बैरेनीमा विशेष शोध', 'Special Research Study on Baireni by Massachusetts Institute of Technology (MIT)'],
    ['mit_summary', 'नेपाल इन्स्टिच्युट अफ अर्बन एण्ड रिजनल स्टडिज (NIURS) सँगको सहकार्यमा अमेरिकाको विश्वविख्यात विश्वविद्यालय MIT का शहरी योजनाका स्नातकोत्तर शोधकर्ता मिलन चुटानी (Mr. Milan Chuttani) ले MISTI दक्षिण एशिया कार्यक्रम अन्तर्गत बैरेनी जग्गा एकीकरण आयोजनाको स्थलगत अध्ययन गरी विशेष अनुसन्धान शोध तयार गर्नुभएको छ। यस शोधले स्थानीय समुदायको विश्वास जितेर आदिवासी समुदायलाई नविस्थापित गरी योजनाबद्ध शहर निर्माण गर्ने नवीन दृष्टिकोण प्रस्तुत गरेको छ।', 'In collaboration with the Nepal Institute of Urban and Regional Studies (NIURS), MIT urban planning graduate researcher Mr. Milan Chuttani conducted field research under the MISTI South Asia Program on the Baireni Land Pooling Project, highlighting how local trust and inclusive participation enable planned urbanization without displacing indigenous communities.'],
    ['mit_report_url', '/Documents/Baireni%20Land%20Pooling%20Project%20-%20Final%20Report%20(Vyas-MISTI-NIURS)%20(1).pdf', '/Documents/Baireni%20Land%20Pooling%20Project%20-%20Final%20Report%20(Vyas-MISTI-NIURS)%20(1).pdf'],
    ['future_phase2_title', 'बृहत बैरेनी जग्गा एकीकरण आयोजना (दोस्रो चरण)', 'Greater Baireni Land Pooling Project (Phase II)'],
    ['future_phase2_desc', 'पहिलो चरण (२६१ रोपनी) को सफलता र स्थानीयको सकारात्मक सहभागितालाई आधार बनाई व्यास नगरपालिका वडा नं. १० मा १,५३६ रोपनी क्षेत्रफल समेट्ने गरी दोस्रो चरणको आयोजना अघि बढाइएको छ। यस आयोजनाको DPR शहरी विकास तथा भवन निर्माण विभाग (DUDBC) मार्फत तयार गर्ने प्रक्रिया अघि बढेको छ।', 'Building on the success of Phase I (261 Ropani), Phase II is advancing across 1,536 Ropani in Vyas Ward-10, with the Detailed Project Report (DPR) under preparation via DUDBC.'],
    ['future_manahunkot_title', 'मानहुँकोट पर्यटकीय ग्राम - जग्गा एकीकरण आयोजना', 'Manahunkot Tourist Village Land Pooling Project'],
    ['future_manahunkot_desc', 'दमौली बजार नजिकै प्राकृतिक दृष्टिले अत्यन्त आकर्षक पर्यटकीय गन्तव्य व्यास नगरपालिका वडा नं. ५ स्थित मानहुँकोटमा करिब ७०० रोपनी क्षेत्रफलमा पर्यटकीय ग्राम (Tourist Village) को रूपमा विकास गर्न जग्गा एकीकरण आयोजना सञ्चालन गर्ने संस्थागत तयारी भइरहेको छ।', 'Institutional preparation is underway to develop a planned Tourist Village across approx. 700 Ropani at Manahunkot (Vyas Ward-5), a premier scenic destination near Damauli.'],
    ['display_config', JSON.stringify(DEFAULT_DISPLAY_CONFIG), JSON.stringify(DEFAULT_DISPLAY_CONFIG)]
  ];
  const insertSetting = db.prepare(`INSERT INTO site_settings (key, value_ne, value_en) VALUES (?, ?, ?)`);
  for (const row of settingsData) {
    insertSetting.run(...row);
  }

  // 3. CORE STATS (Authoritative PPT 2083/08/24)
  const statsData = [
    ['total_area_ropani', 262.6, '२६२-९-१-० रोपनी', '262-9-1-0 Ropani', 'आयोजना कुल क्षेत्रफल', 'Total Project Area', '(१,३३,५८२.२१ व.मि.)', '(133,582.21 sq.m.)', 'fas fa-chart-area', 1],
    ['beneficiary_families', 231, '२३१', '231', 'प्रत्यक्ष लाभग्राही परिवार', 'Direct Beneficiary Families', '३४७ साबिक कित्ताबाट', 'From 347 Original Parcels', 'fas fa-users', 2],
    ['modern_roads_m', 4191, '४,१९१ मि.', '4,191 m', 'कालोपत्रे सडक र ढल', 'Blacktopped Roads & Drains', '८, ७, ६ र ४ मि. चौडा', '8m, 7m, 6m & 4m Widths', 'fas fa-road', 3],
    ['total_project_cost', 9.62, 'रु. ९.६२ करोड', 'NPR 9.62 Cr', 'कुल आयोजना लागत', 'Total Project Cost', '३०% पालिका + ७०% TDF ऋण', '30% Vyas + 70% TDF Loan', 'fas fa-coins', 4]
  ];
  const insertStat = db.prepare(`
    INSERT INTO core_stats (stat_key, value_num, value_display_ne, value_display_en, label_ne, label_en, sublabel_ne, sublabel_en, icon, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const row of statsData) {
    insertStat.run(...row);
  }

  // 4. LAND USE (Authoritative 4 categories totaling 100.00% / 1,33,582.21 sq.m.)
  const landUseData = [
    [
      'विकसित निजी घडेरी', 'Developed Residential Plots', 67.86, '90,647.49',
      '१७८-२-३-३ रोपनी', '178-2-3-3 Ropani', 231, 1,
      'मूल जग्गाधनीहरूलाई चारकिल्ला मिलेका, सडक र पूर्वाधार पुगेका विकसित घडेरी फिर्ता गरिने क्षेत्र (९०,६४७.४९ व.मि.)',
      'Serviced residential plots with proper road access and utilities returned to original landowners (90,647.49 sq.m.)',
      '#1a5276', 'fas fa-home', 1
    ],
    [
      'बाटो र ढल सञ्जाल', 'Roads & Drainage Network', 19.34, '25,833.13',
      '५०-१२-१-४ रोपनी', '50-12-1-4 Ropani', 0, 1,
      '८ मि., ७ मि., ६ मि. र ४ मि. चौडाइका कुल ४,१९१ मि. कालोपत्रे सडक तथा टिक ड्रेन नाला (२५,८३३.१३ व.मि.)',
      '4,191m blacktopped roads of 8m, 7m, 6m, and 4m widths with RCC tick-drain networks (25,833.13 sq.m.)',
      '#2980b9', 'fas fa-road', 2
    ],
    [
      'खुल्ला सार्वजनिक क्षेत्र र पार्क', 'Public Open Space & Park (DUDBC)', 8.05, '10,754.28',
      '२१-२-०-४ रोपनी', '21-2-0-4 Ropani', 0, 1,
      'वातावरण संरक्षण, हरित पार्क र बाल उद्यान — संघीय शहरी विकास कार्यालय (DUDBC) कास्की मार्फत करिब रु. ३ करोडको टेन्डर प्रक्रियामा (१०,७५४.२८ व.मि.)',
      'Green parks and community open space — approx. NPR 3 Crore tender via Federal DUDBC Kaski (10,754.28 sq.m.)',
      '#0f766e', 'fas fa-tree', 3
    ],
    [
      'बिक्रीयोग्य जग्गा (Sales Plot)', 'Sales Plots for TDF Loan Repayment', 4.75, '6,347.31',
      '१२-७-२-३ रोपनी', '12-7-2-3 Ropani', 16, 1,
      'नगर विकास कोष (TDF) को ७०% ऋण भुक्तानी तथा पूर्वाधार निर्माण खर्च जुटाउन आरक्षित घडेरी (६,३४७.३१ व.मि.)',
      'Reserve plots dedicated to repaying the 70% TDF loan and self-financing infrastructure costs (6,347.31 sq.m.)',
      '#d97706', 'fas fa-hand-holding-usd', 4
    ]
  ];
  const insertLandUse = db.prepare(`
    INSERT INTO land_use (
      category_ne, category_en, percentage, area_sqm, area_ropani_ne, area_ropani_en,
      area_bkd_ne, area_bkd_en, plot_count, is_visible,
      description_ne, description_en, color, icon, sort_order
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const row of landUseData) {
    const [catNe, catEn, pct, areaSqm, rapdNe, rapdEn, plotCount, isVisible, descNe, descEn, color, icon, sortOrder] = row;
    const bkd = NepalArea.sqmToBkd(NepalArea.parseSqm(areaSqm));
    insertLandUse.run(
      catNe, catEn, pct, areaSqm, rapdNe, rapdEn,
      `${bkd.ne} बिघा`, `${bkd.en} Bigha`, plotCount, isVisible,
      descNe, descEn, color, icon, sortOrder
    );
  }

  // 5. INFRASTRUCTURE (7 core items aligned with PPT/PDF)
  const infraData = [
    [
      'कालोपत्रे सडक तथा पहुँच मार्ग', 'Blacktopped Roads & Access Network',
      'कुल ४,१९१ मिटर सडक', '4,191m Total Road Network',
      '८ मि. चौडाइ (४२२ मि.), ७ मि. चौडाइ (१,२१५ मि.), ६ मि. चौडाइ (२,२२० मि.) र ४ मि. चौडाइ (३३४ मि.) का स्तरीय कालोपत्रे सडकहरू, पैदल फुटपाथ र सहज पहुँच।',
      'Standard blacktopped roads of 8m (422m), 7m (1,215m), 6m (2,220m), and 4m (334m) widths with footpaths and smooth vehicular access.',
      '४ वटा मानक चौडाइमा ४,१९१ मि. सञ्जाल', '4,191m network across 4 standard widths',
      '८ मि. (४२२ मि.), ७ मि. (१,२१५ मि.), ६ मि. (२,२२० मि.), ४ मि. (३३४ मि.)', '8m (422m), 7m (1,215m), 6m (2,220m), 4m (334m)',
      '४,१९१ मिटर', '4,191 meters', 'निर्माण कार्य जारी', 'Under Construction',
      'fas fa-road', '#1a5276', 1
    ],
    [
      'वर्षात तथा ढल निकास प्रणाली', 'Stormwater & Sewerage Drainage System',
      'टिक ड्रेन र मुख्य नाली', 'Tick-Drain & Main Outfall',
      'सडकको दुवैतर्फ आरसीसी नाला कभर (टिक ड्रेन) सहित आयोजनाको बीच धाप क्षेत्रमा ठूलो मुख्य ढल निकास नाली निर्माण कार्य।',
      'RCC covered tick drains along both sides of roads plus a major central stormwater outfall drain through the Dhap wetland corridor.',
      'डुबान नियन्त्रण तथा सुरक्षित पानी निकास', 'Flood mitigation & safe stormwater disposal',
      'आरसीसी टिक ड्रेन तथा मुख्य धाप ढल निकास', 'RCC Tick Drain & Central Dhap Main Drain',
      'सम्पूर्ण क्षेत्र', 'Entire Project Area', 'मुख्य नाली निर्माण सम्पन्नोन्मुख', 'Main Drain Near Completion',
      'fas fa-water', '#2980b9', 2
    ],
    [
      'Closed-Loop शुद्ध खानेपानी', 'Closed-Loop Clean Drinking Water',
      '७,४२८ मिटर पाइपलाइन', '7,428m HDPE Pipeline',
      'HDPE Closed-Loop प्रणाली अन्तर्गत ७५ मिमि (६१० मि.) र ६३ मिमि (६,८१८ मि.) पाइपलाइनमार्फत आयोजनाका प्रत्येक घडेरीमा शुद्ध र स्वच्छ पानी वितरण।',
      'Clean drinking water supply to every residential plot via a 75mm (610m) and 63mm (6,818m) HDPE Closed-Loop distribution network.',
      'घरघरमा स्वच्छ खानेपानी आपूर्ति संरचना', 'Household-level clean water infrastructure',
      'HDPE 75mm (६१० मि.) र 63mm (६,८१८ मि.)', 'HDPE 75mm (610m) & 63mm (6,818m)',
      '७,४२८ मिटर', '7,428 meters', 'पाइपलाइन विस्तार कार्य', 'Pipeline Installation',
      'fas fa-faucet-drip', '#0f766e', 3
    ],
    [
      'सुरक्षित विद्युतीकरण तथा सडक बत्ती', 'Safe Electrification & Street Lighting',
      'PSC पोल तथा लाइन', 'PSC Poles & Power Lines',
      'नेपाल विद्युत प्राधिकरण तनहुँ वितरण केन्द्रसँगको प्राविधिक समन्वयमा सुरक्षित PSC बिजुली पोल, कन्डक्टर तार तथा वितरण प्रणाली व्यवस्थित विस्तार।',
      'Organized installation of PSC electric poles, overhead conductors, and distribution transformers in coordination with NEA Tanahun Distribution Center.',
      'सुरक्षित उर्जा तथा उज्यालो बस्ती विकास', 'Reliable power & illuminated streets',
      'PSC पोल, कन्डक्टर तार तथा सडक बत्ती', 'PSC Poles, Conductors & Street Lights',
      'सम्पूर्ण सडक लाइन', 'All Road Corridors', 'पोल तथा तार जडान कार्य', 'Pole & Line Installation',
      'fas fa-bolt-lightning', '#d97706', 4
    ],
    [
      'प्रि-फ्याब आयोजना कार्यालय (PIU)', 'Pre-Fab Project Office (PIU)',
      '१,२७० वर्गफिट भवन', '1,270 sq.ft Office Building',
      'आयोजना स्थलभित्रै सेवाग्राही, जग्गाधनी र प्राविधिक टोलीलाई नियमित सेवा, परामर्श र सूचना प्रवाहका लागि निर्मित आधुनिक प्रि-फ्याब भवन।',
      'Modern on-site low-cost prefabricated PIU field office providing daily technical consultations, survey inquiries, and public services to landowners.',
      'स्थलगत प्राविधिक तथा प्रशासनिक सेवा केन्द्र', 'On-site technical & administrative service center',
      'Low-cost Pre-Fabricated Building (१,२७० वर्गफिट)', 'Low-cost Pre-Fabricated Building (1,270 sq.ft)',
      '१ भवन', '1 Building', 'कार्यालय सञ्चालनमा', 'Operational',
      'fas fa-building-columns', '#154360', 5
    ],
    [
      'खुल्ला क्षेत्र पार्क तथा हरित पूर्वाधार (DUDBC)', 'Open Space Park & Green Infrastructure (DUDBC)',
      'करिब रु. ३ करोड लगानी', 'Approx. NPR 3 Cr Tender',
      'सङ्घीय शहरी विकास तथा भवन निर्माण कार्यालय कास्कीको सह-लगानीमा २१-२-०-४ रोपनी (८.०५%) खुल्ला क्षेत्रमा आधुनिक पार्क तथा अन्य पूर्वाधार निर्माण टेन्डर प्रक्रियामा।',
      'Modern community park and green public amenities across 21-2-0-4 Ropani (8.05%) under approx. NPR 3 Crore tender via Federal DUDBC Kaski.',
      'संघीय सह-लगानीमा हरित सामुदायिक पार्क', 'Federal co-investment in green public space',
      'DUDBC कास्की पार्क तथा खुला क्षेत्र पूर्वाधार', 'DUDBC Kaski Park & Open Space Infrastructure',
      '२१-२-०-४ रोपनी (८.०५%)', '21-2-0-4 Ropani (8.05%)', 'करिब रु. ३ करोड टेन्डर प्रक्रियामा', 'NPR 3 Cr Tender In Process',
      'fas fa-tree', '#1e8449', 6
    ],
    [
      'वैज्ञानिक कित्ताकाट तथा लालपुर्जा', 'Scientific Cadastral Re-Plotting & Lalpurja',
      '३४७ कित्ता → २३१ परिवार', '347 Parcels → 231 Families',
      'नापी र मालपोत कार्यालयसँगको समन्वयमा स्वीकृत चक्लाबन्दी नक्सा र लंग शीट बमोजिम प्रत्येक कित्ताको सिमाना यकिन गरी जग्गाधनी पुर्जा फिर्ता प्रक्रिया।',
      'Boundary demarcation and new Land Ownership Certificate (Lalpurja) issuance for 231 families based on the approved cadastral map and Long Sheet.',
      'जग्गाधनीहरूको हकहित र स्वामित्व सुनिश्चित', 'Secured land tenure and landowner rights',
      'स्वीकृत चक्लाबन्दी नक्सा र लंग शीट बमोजिम', 'Per Approved Cadastral Map & Long Sheet',
      '३४७ साबिक कित्ता / २३१ परिवार', '347 Original Parcels / 231 Families', 'स्रेस्ता मिलान र फिर्ता चरण', 'Record Reconciliation & Return Phase',
      'fas fa-draw-polygon', '#b45309', 7
    ]
  ];
  const insertInfra = db.prepare(`
    INSERT INTO infrastructure (title_ne, title_en, badge_ne, badge_en, description_ne, description_en, footer_ne, footer_en, specs_ne, specs_en, quantity_ne, quantity_en, status_ne, status_en, icon, accent_color, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const row of infraData) {
    insertInfra.run(...row);
  }

  // 6. 14-STEP WORKFLOW
  const workflowData = [
    [1, 'योजना प्रस्ताव र निर्णय', 'Project Proposal & Decision', 'उपयुक्त क्षेत्र पहिचान गरी व्यास नगरपालिकाबाट बैरेनी क्षेत्र छनौट र प्रारम्भिक सीमाङ्कन।', 'Site identification, selection of Baireni area by Vyas Municipality, and preliminary boundary demarcation.', 'completed'],
    [2, 'सूचना र तथ्यांक संकलन', 'Information & Data Collection', 'आयोजना क्षेत्रभित्रका ३४७ कित्ताका जग्गाधनी, कित्ता र क्षेत्रफलको यथार्थ विवरण संकलन।', 'Collection of verified ownership, parcel, and area records for all 347 original plots inside the project boundary.', 'completed'],
    [3, 'सम्भाव्यता अध्ययन', 'Feasibility Study', 'NSET सँगको प्राविधिक सहकार्यमा भौतिक, आर्थिक, वातावरणीय र सामाजिक पक्षको गहन अध्ययन।', 'In-depth physical, financial, environmental, and social feasibility assessment in partnership with NSET Nepal.', 'completed'],
    [4, 'सहमति र सहभागिता', 'Consensus & Participation', 'कम्तीमा ५१% जग्गाधनीको लिखित सहमति लिई समावेशी उपभोक्ता समिति गठन।', 'Securing written consent from at least 51% of landowners and forming an inclusive Users Committee.', 'completed'],
    [5, 'मस्यौदा योजना तयारी', 'Draft Plan Preparation', 'ब्लक ले-आउट, सडक सञ्जाल डिजाइन र जग्गा योगदान प्रतिशतको प्रारम्भिक खाका।', 'Drafting block layout, road hierarchy design, and preliminary land contribution ratios.', 'completed'],
    [6, 'राजपत्र स्वीकृति', 'Nepal Gazette Approval', 'शहरी विकास मन्त्रालयबाट स्वीकृत भई २०७८ फागुन २ गते नेपाल राजपत्रमा प्रकाशन।', 'Approved by the Ministry of Urban Development and officially published in the Nepal Gazette on 2078 Falgun 02 BS.', 'completed'],
    [7, 'विस्तृत नापजाँच', 'Detailed Cadastral Survey', 'आधुनिक डिजिटल प्रविधिबाट क्षेत्रको विस्तृत नापजाँच, नक्साङ्कन र सिमाना निर्धारण।', 'High-precision digital cadastral surveying, mapping, and boundary verification of the entire project area.', 'completed'],
    [8, 'इन्जिनियरिङ डिजाइन', 'Engineering Design', 'सडक, नाला, ढल, पानी, बिजुली लगायत सम्पूर्ण पूर्वाधारको विस्तृत प्राविधिक डिजाइन।', 'Detailed engineering design for roads, tick drains, sewerage, HDPE water supply, and electrification.', 'completed'],
    [9, 'वित्तीय व्यवस्थापन', 'Financial Management', 'रु. ९.२४ करोड कुल लागत: व्यास नगरपालिका ३०% बिँज पूँजी र नगर विकास कोष (TDF) ७०% ऋण।', 'Total project budget of NPR 92.47M financed via 30% Vyas Municipality seed capital and 70% TDF loan.', 'completed'],
    [10, 'योगदान तालिका (Long Sheet)', 'Contribution Table (Long Sheet)', 'प्रत्येक कित्ताको जग्गा योगदान प्रतिशत निर्धारण र सार्वजनिक सूचना जारी।', 'Calculation of equitable land contribution percentages per parcel and publication of the official Long Sheet.', 'completed'],
    [11, 'नक्सा सार्वजनिक र राय', 'Public Map & Feedback', 'चक्लाबन्दी नक्सा सार्वजनिक गरी जग्गाधनीहरूको राय, सुझाव र दाबी-विरोध सम्बोधन।', 'Public display of the re-plotting map to collect landowner feedback and resolve claims and objections.', 'completed'],
    [12, 'पूर्वाधार निर्माण सञ्चालन', 'Infrastructure Construction', 'कालोपत्रे सडक, ढल, विद्युत तथा खानेपानी सञ्जाल निर्माण कार्य अन्तिम चरणमा।', 'Active construction of blacktopped roads, drainage, electricity poles, and drinking water pipelines.', 'active'],
    [13, 'घडेरी फिर्ता र लालपुर्जा', 'Plot Return & Lalpurja', 'नापी र मालपोतबाट स्रेस्ता मिलान भई विकसित घडेरीको नयाँ जग्गाधनी प्रमाण पुर्जा वितरण।', 'Land record reconciliation with Survey & Land Revenue offices for issuing new Lalpurja titles of developed plots.', 'active'],
    [14, 'हस्तान्तरण र दिगो सञ्चालन', 'Handover & Sustainable Operation', 'पूर्वाधार निर्माण पूरा भएपछि मात्र विकसित घडेरी जग्गाधनीहरूलाई फिर्ता गरिने र व्यवस्थित बस्ती हस्तान्तरण हुने।', 'Final handover of fully serviced plots and planned urban infrastructure to the community upon completion.', 'upcoming']
  ];
  const insertStep = db.prepare(`
    INSERT INTO workflow_steps (step_no, title_ne, title_en, description_ne, description_en, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const row of workflowData) {
    insertStep.run(...row);
  }

  // 7. PROGRESS ITEMS (summary, indicator, spec, contract, milestone)
  const insertProgress = db.prepare(`
    INSERT INTO progress_items (
      item_type, title_ne, title_en, subtitle_ne, subtitle_en, description_ne, description_en,
      percentage, status_ne, status_en, status_code,
      contractor_ne, contractor_en, address_ne, address_en, tender_date_bs, contract_date_bs,
      date_bs, date_ad, quantity_ne, quantity_en, color, icon, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // 7a. Summary cards (4)
  const summaryItems = [
    ['summary', 'सडक तथा नाली निर्माण', 'Road & Drain Construction', '', '', '', '', 82, '८२%', '82%', 'ongoing', '', '', '', '', '', '', '', '', '', '', '#154360', 'fas fa-hard-hat', 1],
    ['summary', 'ढल निकास व्यवस्थापन', 'Stormwater Drainage Management', '', '', '', '', 88, '८८%', '88%', 'ongoing', '', '', '', '', '', '', '', '', '', '', '#2980b9', 'fas fa-water', 2],
    ['summary', 'खानेपानी HDPE सञ्जाल', 'HDPE Drinking Water Network', '', '', '', '', 75, '७५%', '75%', 'ongoing', '', '', '', '', '', '', '', '', '', '', '#16a085', 'fas fa-tint', 3],
    ['summary', 'स्रेस्ता मिलान तथा नक्सांकन', 'Record Reconciliation & Mapping', '', '', '', '', 95, '९५%', '95%', 'ongoing', '', '', '', '', '', '', '', '', '', '', '#27ae60', 'fas fa-file-contract', 4]
  ];
  for (const r of summaryItems) insertProgress.run(...r);

  // 7b. Detailed Progress Indicators (10)
  const indicatorItems = [
    ['indicator', 'सम्भाव्यता अध्ययन तथा मस्यौदा योजना', 'Feasibility Study & Draft Plan', 'NSET विज्ञ टोली', 'NSET Expert Team', '', '', 100, 'प्रतिवेदन स्वीकृत', 'Report Approved', 'completed', '', '', '', '', '', '', '', '', '', '', '#2ecc71', 'fas fa-check-circle', 1],
    ['indicator', 'नेपाल राजपत्र प्रकाशन तथा स्वीकृति', 'Nepal Gazette Publication & Approval', '२०७८/११/०२', '2078/11/02 BS', '', '', 100, 'राजपत्रमा प्रकाशित', 'Published in Gazette', 'completed', '', '', '', '', '', '', '२०७८/११/०२', '2022-02-14', '', '', '#2ecc71', 'fas fa-check-circle', 2],
    ['indicator', 'नगर विकास कोष (TDF) सँग ऋण सम्झौता', 'Loan Agreement with Town Development Fund (TDF)', 'रु. ६.४७ करोड', 'NPR 64.7 Million', '', '', 100, 'सम्झौता भएको', 'Agreement Signed', 'completed', '', '', '', '', '', '', '२०७९/०८/१४', '2022-11-30', '', '', '#2ecc71', 'fas fa-check-circle', 3],
    ['indicator', 'चक्लाबन्दी नक्सा तथा Long Sheet सार्वजनिक', 'Re-Plotting Map & Long Sheet Publication', '२०८०/०५/१३', '2080/05/13 BS', '', '', 100, 'सार्वजनिक भइसकेको', 'Published Publicly', 'completed', '', '', '', '', '', '', '२०८०/०५/१३', '2023-08-30', '', '', '#2ecc71', 'fas fa-check-circle', 4],
    ['indicator', 'प्रथम चरण पूर्वाधार निर्माण', 'Phase I Infrastructure Construction', 'विश्वास एण्ड बिपु कन्स्ट्रक्सन', 'Bishwas & Bipu Construction', '', '', 85, '८५% (जारी)', '85% (Ongoing)', 'ongoing', '', '', '', '', '', '', '', '', '', '', '#3498db', 'fas fa-road', 5],
    ['indicator', 'दोस्रो चरण पूर्वाधार निर्माण', 'Phase II Infrastructure Construction', 'HRB-शिवदेव जेभी', 'HRB-Shivadev JV', '', '', 75, '७५% (जारी)', '75% (Ongoing)', 'ongoing', '', '', '', '', '', '', '', '', '', '', '#3498db', 'fas fa-road', 6],
    ['indicator', 'खानेपानी वितरण पाइपलाइन', 'Drinking Water Distribution Pipeline', '७,४२८ मि. HDPE Closed Loop', '7,428m HDPE Closed Loop', '', '', 75, '७५% (जारी)', '75% (Ongoing)', 'ongoing', '', '', '', '', '', '', '', '', '', '', '#f39c12', 'fas fa-tint', 7],
    ['indicator', 'विद्युतीकरण तथा PSC पोल जडान', 'Electrification & PSC Pole Installation', 'विद्युत प्राधिकरण समन्वय', 'NEA Tanahun Coordination', '', '', 70, '७०% (जारी)', '70% (Ongoing)', 'ongoing', '', '', '', '', '', '', '', '', '', '', '#f39c12', 'fas fa-bolt', 8],
    ['indicator', 'आयोजना कार्यान्वयन इकाई प्रि-फ्याब भवन', 'PIU Pre-Fab Office Building', '१,२७० व.फिट', '1,270 sq.ft', '', '', 100, 'भवन तयार (कार्यालय सञ्चालनमा)', 'Completed (Operational)', 'completed', '', '', '', '', '', '', '', '', '', '', '#2ecc71', 'fas fa-building', 9],
    ['indicator', 'घडेरी फिर्ता तथा लालपुर्जा वितरण प्रक्रिया', 'Plot Return & Lalpurja Distribution Process', 'नापी/मालपोत समन्वय', 'Survey & Land Revenue Coordination', '', '', 65, 'प्रक्रियामा (फिर्ता हुन बाँकी)', 'In Progress (Pending Return)', 'ongoing', '', '', '', '', '', '', '', '', '', '', '#8e44ad', 'fas fa-certificate', 10]
  ];
  for (const r of indicatorItems) insertProgress.run(...r);

  // 7c. Infrastructure Specs Table (9)
  const specItems = [
    ['spec', 'कालोपत्रे सडक (८ मिटर)', 'Blacktopped Road (8m)', '', '', 'पक्की सडक, नाला कभर सहित (टिक ड्रेन), सडक बत्ती', 'Paved road with covered tick drains and street lights', 82, 'सब-ग्रेड कार्य जारी', 'Sub-grade Works Ongoing', 'ongoing', '', '', '', '', '', '', '', '', '४२२ मिटर', '422 m', '#3498db', 'fas fa-road', 1],
    ['spec', 'कालोपत्रे सडक (७ मिटर)', 'Blacktopped Road (7m)', '', '', 'पक्की सडक, दुवैतर्फ टिक ड्रेन कभर नाला', 'Paved road with covered tick drains on both sides', 82, 'नाला तथा सब-बेस जारी', 'Drain & Sub-base Ongoing', 'ongoing', '', '', '', '', '', '', '', '', '१,२१५ मिटर', '1,215 m', '#3498db', 'fas fa-road', 2],
    ['spec', 'कालोपत्रे सडक (६ मिटर)', 'Blacktopped Road (6m)', '', '', 'आवासीय भित्री पहुँच सडक', 'Internal residential access roads', 80, 'निर्माण कार्य जारी', 'Construction Ongoing', 'ongoing', '', '', '', '', '', '', '', '', '२,२२० मिटर', '2,220 m', '#3498db', 'fas fa-road', 3],
    ['spec', 'कालोपत्रे सडक (४ मिटर)', 'Blacktopped Road (4m)', '', '', 'शाखा सडक', 'Branch access roads', 80, 'निर्माण कार्य जारी', 'Construction Ongoing', 'ongoing', '', '', '', '', '', '', '', '', '३३४ मिटर', '334 m', '#3498db', 'fas fa-road', 4],
    ['spec', 'ढल व्यवस्थापन', 'Drainage Management', '', '', 'आयोजनाको बीच धाप क्षेत्रमा ठूलो ढल निकास नाली निर्माण', 'Major stormwater outfall drain in central Dhap corridor', 88, 'मुख्य नाली निर्माण जारी', 'Main Drain Construction Ongoing', 'ongoing', '', '', '', '', '', '', '', '', 'सम्पूर्ण क्षेत्र', 'Entire Area', '#2980b9', 'fas fa-water', 5],
    ['spec', 'खानेपानी सञ्जाल (Closed Loop - 75mm)', 'Water Supply Network (Closed Loop - 75mm)', '', '', 'HDPE 75 mm पाइपलाइन', 'HDPE 75 mm primary pipeline', 75, 'पाइप बिछ्याउने कार्य प्रगतिमा', 'Pipe Laying In Progress', 'ongoing', '', '', '', '', '', '', '', '', '६१० मिटर', '610 m', '#16a085', 'fas fa-tint', 6],
    ['spec', 'खानेपानी सञ्जाल (Closed Loop - 63mm)', 'Water Supply Network (Closed Loop - 63mm)', '', '', 'HDPE 63 mm पाइपलाइन', 'HDPE 63 mm distribution pipeline', 75, 'बिछ्याउने कार्य निरन्तर', 'Installation Continuing', 'ongoing', '', '', '', '', '', '', '', '', '६,८१८ मिटर', '6,818 m', '#16a085', 'fas fa-tint', 7],
    ['spec', 'विद्युतीकरण', 'Electrification', '', '', 'PSC Pole निर्माण तथा विद्युत प्राधिकरण तनहुँ वितरण केन्द्र समन्वय', 'PSC pole installation in coordination with NEA Tanahun', 70, 'विद्युतीकरण तथा पोल कार्य जारी', 'Electrification & Pole Works Ongoing', 'ongoing', '', '', '', '', '', '', '', '', 'सम्पूर्ण सडक लाइन', 'All Road Corridors', '#f39c12', 'fas fa-bolt', 8],
    ['spec', 'PIU कार्यालय भवन', 'PIU Office Building', '', '', 'Low cost Pre-Fabricated Building (१,२७० वर्गफिट)', 'Low-cost Pre-Fabricated Building (1,270 sq.ft)', 100, 'कार्यालय सञ्चालनमा', 'Office Operational', 'completed', '', '', '', '', '', '', '', '', '१ भवन', '1 Building', '#2ecc71', 'fas fa-building', 9]
  ];
  for (const r of specItems) insertProgress.run(...r);

  // 7d. Contracts (2)
  const contractItems = [
    ['contract', 'पहिलो चरण', 'Phase I', 'पहिलो चरणको निर्माण कार्य', 'Phase I Infrastructure Construction Works', 'सडक, नाली तथा आधारभूत पूर्वाधार निर्माण कार्य', 'Road, drainage, and primary infrastructure construction', 85, '८५% जारी', '85% Ongoing', 'ongoing', 'श्री Bishwas and Bipu Construction', 'M/s Bishwas and Bipu Construction', 'जोरपाटी, काठमाडौं', 'Jorpati, Kathmandu', '२०७९ फागुन १२', '२०८० चैत २०', '२०८० चैत २०', '2024-04-02', '', '', '#1a5276', 'fas fa-file-signature', 1],
    ['contract', 'दोस्रो चरण', 'Phase II', 'दोस्रो चरणको निर्माण कार्य', 'Phase II Infrastructure Construction Works', 'थप सडक स्तरोन्नति, नाला तथा संरचना निर्माण कार्य', 'Additional road upgrading, drainage, and structural works', 75, '७५% जारी', '75% Ongoing', 'ongoing', 'श्री HRB-Shivadev JV', 'M/s HRB-Shivadev JV', 'धुलिखेल-०४, काभ्रे', 'Dhulikhel-04, Kavre', '२०८० पुस १३', '२०८० चैत २५', '२०८० चैत २५', '2024-04-07', '', '', '#2980b9', 'fas fa-file-signature', 2],
    ['contract', 'खुल्ला क्षेत्र पार्क', 'Open Space Park', 'खुल्ला क्षेत्र पार्क तथा अन्य पूर्वाधार निर्माण', 'Public Open Space Park & Green Infrastructure', '२१-२-०-४ रोपनी (८.०५%) खुल्ला क्षेत्रमा पार्क तथा अन्य पूर्वाधार निर्माण — करिब रु. ३ करोडको टेन्डर प्रक्रियामा', 'Park and civic amenities across 21-2-0-4 Ropani (8.05%) public open space — approx. NPR 3 Crore tender in process', 30, 'टेन्डर प्रक्रियामा', 'Tender In Process', 'ongoing', 'संघीय शहरी विकास तथा भवन निर्माण कार्यालय (DUDBC)', 'Federal Urban Development & Building Office (DUDBC)', 'पोखरा, कास्की', 'Pokhara, Kaski', '२०८३', 'प्रक्रियामा', '२०८३', '2026-06-01', 'करिब रु. ३ करोड', 'Approx. NPR 3 Crore', '#0f766e', 'fas fa-tree', 3]
  ];
  for (const r of contractItems) insertProgress.run(...r);

  // 7e. Milestones Timeline (10)
  const milestoneItems = [
    ['milestone', 'आयोजना सञ्चालन प्रारम्भिक सूचना', 'Initial Project Launch Public Notice', '', '', 'व्यास नगरपालिकाद्वारा वडा नं. १० बैरेनी क्षेत्रमा एकीकृत जग्गा विकास (जग्गा एकीकरण) आयोजना सञ्चालन गर्ने आधिकारिक निर्णय गरी सार्वजनिक सूचना प्रकाशन।', 'Official decision and public notice by Vyas Municipality to launch the Land Pooling Project in Ward-10 Baireni.', 100, 'सम्पन्न', 'Completed', 'completed', '', '', '', '', '', '', '२०७७ मंसिर ३०', '2020-12-15', '', '', '#2ecc71', 'fas fa-flag', 1],
    ['milestone', 'नेपाल राजपत्रमा प्रकाशन', 'Publication in Nepal Gazette', '', '', 'बैरेनी जग्गा एकीकरण आयोजना (प्रथम चरण) को मस्यौदा योजना शहरी विकास मन्त्रालयबाट स्वीकृत भई नेपाल सरकारको राजपत्रमा औपचारिक रूपमा प्रकाशित।', 'Draft plan of Baireni Land Pooling Project (Phase I) approved by the Ministry of Urban Development and formally published in the Nepal Gazette.', 100, 'सम्पन्न', 'Completed', 'completed', '', '', '', '', '', '', '२०७८ फागुन ०२', '2022-02-14', '', '', '#2ecc71', 'fas fa-stamp', 2],
    ['milestone', 'नगर विकास कोषसँग ऋण सम्झौता', 'Loan Agreement with Town Development Fund (TDF)', '', '', 'आयोजनाको पूर्वाधार निर्माणका लागि नगर विकास कोष (TDF) सँग कुल लागतको ७०% ऋण सम्झौता भएको।', 'Signed loan agreement with Town Development Fund (TDF) covering 70% of total infrastructure cost.', 100, 'सम्पन्न', 'Completed', 'completed', '', '', '', '', '', '', '२०७९ मंसिर १४', '2022-11-30', '', '', '#2ecc71', 'fas fa-handshake', 3],
    ['milestone', 'पहिलो चरण निर्माण बोलपत्र आह्वान', 'Phase I Construction Tender Invitation', '', '', 'सार्वजनिक खरिद ऐन अनुसार प्रथम चरणको पूर्वाधार निर्माणका लागि राष्ट्रिय स्तरको बोलपत्र आह्वान सूचना जारी।', 'National competitive bidding invitation published under the Public Procurement Act for Phase I infrastructure.', 100, 'सम्पन्न', 'Completed', 'completed', '', '', '', '', '', '', '२०७९ फागुन १२', '2023-02-24', '', '', '#2ecc71', 'fas fa-bullhorn', 4],
    ['milestone', 'पहिलो चरण निर्माण व्यवसायीसँग सम्झौता', 'Phase I Construction Contract Signing', '', '', 'श्री विश्वास एण्ड बिपु कन्स्ट्रक्सन, जोरपाटी, काठमाडौंसँग पहिलो चरणको निर्माण सम्झौता भई निर्माण सुरु।', 'Contract signed with M/s Bishwas and Bipu Construction (Jorpati, Kathmandu) and construction mobilized.', 100, 'सम्पन्न', 'Completed', 'completed', '', '', '', '', '', '', '२०८० चैत २०', '2024-04-02', '', '', '#2ecc71', 'fas fa-file-signature', 5],
    ['milestone', 'जग्गा योगदान तथा फिर्ता नीति पारित', 'Land Contribution & Return Policy Approved', '', '', 'जग्गाधनीहरूले गर्नुपर्ने योगदान प्रतिशत, सडक तथा खुला स्थान कट्टा गर्ने वैज्ञानिक तालिका र फिर्ता नीति नगर विकास समितिबाट पारित।', 'Scientific land contribution table and plot return policy approved by Vyas Town Development Committee.', 100, 'सम्पन्न', 'Completed', 'completed', '', '', '', '', '', '', '२०८० साउन ३२', '2023-08-17', '', '', '#2ecc71', 'fas fa-gavel', 6],
    ['milestone', 'लंग शीट (Long Sheet) तथा चक्लाबन्दी नक्सा सार्वजनिक', 'Long Sheet & Cadastral Re-Plotting Map Published', '', '', 'स्वीकृत विस्तृत योगदान तालिका (Long Sheet) र ब्लक लेआउट अनुसारको चक्लाबन्दी नक्सा सार्वजनिक गरी सूचना प्रकाशन।', 'Approved detailed contribution table (Long Sheet) and block layout cadastral map publicly released.', 100, 'सम्पन्न', 'Completed', 'completed', '', '', '', '', '', '', '२०८० भदौ १३', '2023-08-30', '', '', '#2ecc71', 'fas fa-map', 7],
    ['milestone', 'दोस्रो चरण निर्माण बोलपत्र आह्वान', 'Phase II Construction Tender Invitation', '', '', 'दोस्रो चरणको थप पूर्वाधार निर्माण कार्यका लागि सार्वजनिक बोलपत्र आह्वान।', 'Public tender invitation issued for Phase II infrastructure construction works.', 100, 'सम्पन्न', 'Completed', 'completed', '', '', '', '', '', '', '२०८० पुस १३', '2023-12-29', '', '', '#2ecc71', 'fas fa-bullhorn', 8],
    ['milestone', 'दोस्रो चरण निर्माण व्यवसायीसँग सम्झौता', 'Phase II Construction Contract Signing', '', '', 'श्री HRB-Shivadev JV, धुलिखेल-०४, काभ्रेसँग दोस्रो चरणको पूर्वाधार निर्माण सम्झौता।', 'Phase II infrastructure contract signed with M/s HRB-Shivadev JV (Dhulikhel-04, Kavre).', 100, 'सम्पन्न', 'Completed', 'completed', '', '', '', '', '', '', '२०८० चैत २५', '2024-04-07', '', '', '#2ecc71', 'fas fa-file-signature', 9],
    ['milestone', 'जग्गा फिर्ता प्रयोजनका लागि कित्ताकाट तथा रोक्का नवीकरण', 'Land Freeze Renewal & Cadastral Reconciliation for Plot Return', '', '', 'जग्गा फिर्ता गर्ने प्रयोजनका लागि बढीमा १ वर्षका लागि हक हस्तान्तरण समेत नहुने गरी कित्ताकाट, खरिद बिक्री रोक्का राखी नयाँ लालपुर्जा तयार पार्ने प्रक्रिया अन्तिम चरणमा।', 'Final-stage cadastral reconciliation and up-to-1-year transaction freeze renewal to prepare and issue new Lalpurja titles.', 100, 'अन्तिम चरणमा', 'Final Stage', 'completed', '', '', '', '', '', '', '२०८१ माघ १४', '2025-01-27', '', '', '#2ecc71', 'fas fa-certificate', 10]
  ];
  for (const r of milestoneItems) insertProgress.run(...r);

  // 8. COMMITTEES & MEMBERS
  const insertCommittee = db.prepare(`
    INSERT INTO committees (slug, name_ne, name_en, description_ne, description_en, summary_role_ne, summary_role_en, note_ne, note_en, icon, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertMember = db.prepare(`
    INSERT INTO committee_members (committee_id, name_ne, name_en, role_ne, role_en, organization_ne, organization_en, responsibility_ne, responsibility_en, phone, email, remarks_ne, remarks_en, is_key_contact, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Committee 1: Vyas Town Development Committee
  const c1 = Number(insertCommittee.run(
    'vyas-tdc',
    'व्यास नगर विकास समिति', 'Vyas Town Development Committee',
    'नगर विकास ऐन २०४५ को दफा ४ बमोजिम गठित आयोजना स्वीकृति, बजेट तथा प्रमुख नीतिगत निर्णय गर्ने सर्वोच्च निकाय',
    'Apex policy-making, approval, and budgetary body formed under Section 4 of the Town Development Act 2045 BS',
    'सर्वोच्च नीतिगत निर्णय निकाय', 'Apex Policy & Decision Body',
    '', '', 'fas fa-landmark', 1
  ).lastInsertRowid);

  const c1Members = [
    ['नगर प्रमुख, व्यास नगरपालिका', 'Mayor, Vyas Municipality', 'संयोजक', 'Coordinator', 'व्यास नगरपालिका', 'Vyas Municipality', 'समिति नेतृत्व तथा प्रमुख नीतिगत निर्णय', 'Committee leadership and key policy decisions', '', '', '', '', 0, 1],
    ['नगर उप-प्रमुख, व्यास नगरपालिका', 'Deputy Mayor, Vyas Municipality', 'सदस्य', 'Member', 'व्यास नगरपालिका', 'Vyas Municipality', 'नीतिगत समन्वय तथा अनुगमन', 'Policy coordination and monitoring', '', '', '', '', 0, 2],
    ['कार्यालय प्रमुख, जिल्ला समन्वय समिति तनहुँ', 'Chief, District Coordination Committee Tanahun', 'सदस्य', 'Member', 'जिल्ला समन्वय समिति तनहुँ', 'DCC Tanahun', 'जिल्ला स्तरीय अन्तर-निकाय समन्वय', 'District-level inter-agency coordination', '', '', '', '', 0, 3],
    ['प्रमुख जिल्ला अधिकारी (CDO), जिल्ला प्रशासन कार्यालय तनहुँ', 'Chief District Officer (CDO), DAO Tanahun', 'सदस्य', 'Member', 'जिल्ला प्रशासन कार्यालय तनहुँ', 'DAO Tanahun', 'प्रशासनिक सहजीकरण तथा शान्ति सुरक्षा', 'Administrative facilitation and public security', '', '', '', '', 0, 4],
    ['प्रमुख मालपोत अधिकृत, मालपोत कार्यालय तनहुँ', 'Chief Land Revenue Officer, Tanahun', 'सदस्य', 'Member', 'मालपोत कार्यालय तनहुँ', 'Land Revenue Office Tanahun', 'जग्गा स्वामित्व, स्रेस्ता कायम र रोक्का/फुकुवा', 'Land ownership records, freeze & release', '', '', '', '', 0, 5],
    ['प्रमुख नापी अधिकृत, नापी कार्यालय तनहुँ', 'Chief Survey Officer, Survey Office Tanahun', 'सदस्य', 'Member', 'नापी कार्यालय तनहुँ', 'Survey Office Tanahun', 'नापजाँच, सिमाना निर्धारण र कित्ताकाट नक्सा', 'Surveying, boundary demarcation & cadastral plotting', '', '', '', '', 0, 6],
    ['वडाध्यक्ष, वडा नं. १० कार्यालय (आयोजना स्थल)', 'Ward Chairperson, Ward No. 10 (Project Site)', 'सदस्य', 'Member', 'वडा नं. १० कार्यालय', 'Ward-10 Office', 'स्थानीय तह समन्वय र सहजकर्ता', 'Local-level coordination and facilitation', '', '', '', '', 0, 7],
    ['वडाध्यक्ष, वडा नं. ०६ कार्यालय', 'Ward Chairperson, Ward No. 06', 'सदस्य', 'Member', 'वडा नं. ०६ कार्यालय', 'Ward-06 Office', 'नगर विकास समिति सदस्य', 'Town Development Committee member', '', '', '', '', 0, 8],
    ['वडाध्यक्ष, वडा नं. ०५ कार्यालय', 'Ward Chairperson, Ward No. 05', 'सदस्य', 'Member', 'वडा नं. ०५ कार्यालय', 'Ward-05 Office', 'नगर विकास समिति सदस्य', 'Town Development Committee member', '', '', '', '', 0, 9],
    ['प्रमुख प्रशासकीय अधिकृत, व्यास नगरपालिका', 'Chief Administrative Officer, Vyas Municipality', 'सदस्य सचिव', 'Member Secretary', 'व्यास नगरपालिका', 'Vyas Municipality', 'समितिको प्रशासनिक निर्णय कार्यान्वयन', 'Execution of administrative committee decisions', '', '', '', '', 0, 10]
  ];
  for (const m of c1Members) insertMember.run(c1, ...m);

  // Committee 2: Project Management Sub-Committee
  const c2 = Number(insertCommittee.run(
    'project-management',
    'आयोजना व्यवस्थापन उप-समिति', 'Project Management Sub-Committee',
    'आयोजनाको समग्र व्यवस्थापन, निर्देशन, PIU कार्य समीक्षा र सरोकारवाला निकायहरूसँग प्रत्यक्ष समन्वय गर्ने निकाय',
    '16-member committee overseeing overall management, PIU review, and direct coordination with stakeholder agencies',
    'समन्वय तथा निर्देशन संयन्त्र', 'Coordination & Oversight Body',
    '', '', 'fas fa-sitemap', 2
  ).lastInsertRowid);

  const c2Members = [
    ['नगर प्रमुख, व्यास नगरपालिका', 'Mayor, Vyas Municipality', 'संयोजक', 'Coordinator', 'व्यास नगरपालिका', 'Vyas Municipality', 'उप-समिति नेतृत्व', 'Sub-committee leadership', '', '', '', '', 0, 1],
    ['नगर उप-प्रमुख, व्यास नगरपालिका', 'Deputy Mayor, Vyas Municipality', 'सदस्य', 'Member', 'व्यास नगरपालिका', 'Vyas Municipality', 'समन्वय तथा समीक्षा', 'Coordination and review', '', '', '', '', 0, 2],
    ['प्रमुख जिल्ला अधिकारी, जि.प्र.का. तनहुँ', 'Chief District Officer, DAO Tanahun', 'सदस्य', 'Member', 'जिल्ला प्रशासन कार्यालय तनहुँ', 'DAO Tanahun', 'कानुनी तथा प्रशासनिक सहजीकरण', 'Legal and administrative facilitation', '', '', '', '', 0, 3],
    ['प्रमुख प्रशासकीय अधिकृत, व्यास नगरपालिका', 'Chief Administrative Officer, Vyas Municipality', 'सदस्य', 'Member', 'व्यास नगरपालिका', 'Vyas Municipality', 'प्रशासनिक व्यवस्थापन', 'Administrative management', '', '', '', '', 0, 4],
    ['वडा अध्यक्ष, वडा नं. १० कार्यालय', 'Ward Chairperson, Ward No. 10', 'सदस्य', 'Member', 'वडा नं. १० कार्यालय', 'Ward-10 Office', 'स्थानीय जनसम्पर्क', 'Local public liaison', '', '', '', '', 0, 5],
    ['कार्यालय प्रमुख, जिल्ला मालपोत कार्यालय तनहुँ', 'Office Chief, District Land Revenue Office Tanahun', 'सदस्य', 'Member', 'मालपोत कार्यालय तनहुँ', 'Land Revenue Office Tanahun', 'स्रेस्ता अद्यावधिक', 'Land record updates', '', '', '', '', 0, 6],
    ['कार्यालय प्रमुख, जिल्ला नापी कार्यालय तनहुँ', 'Office Chief, District Survey Office Tanahun', 'सदस्य', 'Member', 'नापी कार्यालय तनहुँ', 'Survey Office Tanahun', 'नक्सा तथा कित्ता व्यवस्थापन', 'Map and parcel management', '', '', '', '', 0, 7],
    ['आयोजना प्रमुख, संघीय शहरी विकास तथा भवन निर्माण कार्यालय पोखरा', 'Project Chief, Federal Urban Development & Building Construction Office Pokhara', 'सदस्य', 'Member', 'संघीय शहरी विकास कार्यालय पोखरा', 'FUDBCO Pokhara', 'संघीय मापदण्ड समन्वय', 'Federal standards coordination', '', '', '', '', 0, 8],
    ['सिनियर डिभिजन इन्जिनियर, सडक डिभिजन कार्यालय तनहुँ', 'Senior Divisional Engineer, Road Division Office Tanahun', 'सदस्य', 'Member', 'सडक डिभिजन कार्यालय तनहुँ', 'Road Division Tanahun', 'सडक पूर्वाधार प्राविधिक राय', 'Road infrastructure technical advisory', '', '', '', '', 0, 9],
    ['सिनियर डिभिजन इन्जिनियर, खानेपानी तथा सरसफाइ डिभिजन तनहुँ', 'Senior Divisional Engineer, Water Supply & Sanitation Division Tanahun', 'सदस्य', 'Member', 'खानेपानी डिभिजन तनहुँ', 'WSSD Tanahun', 'खानेपानी सञ्जाल समन्वय', 'Drinking water network coordination', '', '', '', '', 0, 10],
    ['कार्यालय प्रमुख, नेपाल विद्युत प्राधिकरण तनहुँ वितरण केन्द्र', 'Chief, Nepal Electricity Authority Tanahun Distribution Center', 'सदस्य', 'Member', 'नेपाल विद्युत प्राधिकरण तनहुँ', 'NEA Tanahun', 'विद्युतीकरण समन्वय', 'Electrification coordination', '', '', '', '', 0, 11],
    ['वरिष्ठ शहरी योजनाकार, NSET नेपाल', 'Senior Urban Planner, NSET Nepal', 'सदस्य', 'Member', 'NSET नेपाल', 'NSET Nepal', 'विज्ञ शहरी योजना तथा डिजाइन परामर्श', 'Expert urban planning and design advisory', '', '', '', '', 0, 12],
    ['जग्गाधनी प्रतिनिधि १ (बैरेनी आयोजना)', 'Landowner Representative 1 (Baireni Project)', 'सदस्य', 'Member', 'बैरेनी जग्गाधनी समुदाय', 'Baireni Landowners', 'जग्गाधनीहरूको हकहित प्रतिनिधित्व', 'Representation of landowner interests', '', '', '', '', 0, 13],
    ['जग्गाधनी प्रतिनिधि २ (बैरेनी आयोजना)', 'Landowner Representative 2 (Baireni Project)', 'सदस्य', 'Member', 'बैरेनी जग्गाधनी समुदाय', 'Baireni Landowners', 'जग्गाधनीहरूको हकहित प्रतिनिधित्व', 'Representation of landowner interests', '', '', '', '', 0, 14],
    ['न्यायिक सहजकर्ता, व्यास नगरपालिका', 'Judicial Facilitator, Vyas Municipality', 'सदस्य', 'Member', 'व्यास नगरपालिका', 'Vyas Municipality', 'विवाद निरूपण तथा कानुनी सहजीकरण', 'Dispute resolution and legal facilitation', '', '', '', '', 0, 15],
    ['आयोजना प्रमुख, बैरेनी जग्गा एकीकरण आयोजना', 'Project Chief, Baireni Land Pooling Project', 'सदस्य सचिव', 'Member Secretary', 'आयोजना कार्यान्वयन इकाई (PIU)', 'PIU Baireni', 'दैनिक कार्यसम्पादन प्रतिवेदन तथा संयोजन', 'Daily execution reporting and coordination', '+977 9856043491', 'ravindralalmul@gmail.com', '', '', 0, 16]
  ];
  for (const m of c2Members) insertMember.run(c2, ...m);

  // Committee 3: Project Users Committee
  const c3 = Number(insertCommittee.run(
    'users-committee',
    'आयोजना उपभोक्ता समिति', 'Project Users Committee',
    'स्थानीय जग्गाधनीहरूको प्रतिनिधित्व, सर्वदलीय सहमति र समावेशी सहभागिता',
    'Autonomous committee representing local landowners with inclusive indigenous Darai, Bote, Dalit, and women participation',
    'स्थानीय जग्गाधनीहरूको प्रतिनिधित्व', 'Local Landowners Representation',
    'अनुगमन उप-समिति: संयोजक ऋषिराम ढुंगाना (सदस्यहरू: यज्ञप्रसाद गौतम, सागर घिमिरे, अञ्जलि दरै, मनमाया बोटे) | विवाद व्यवस्थापन उप-समिति: संयोजक मायानाथ कोइराला (सदस्यहरू: दुर्गा पौडेल, नारायण अधिकारी)',
    'Monitoring Sub-Committee: Coord. Rishiram Dhungana (Members: Yagyaprasad Gautam, Sagar Ghimire, Anjali Darai, Manmaya Bote) | Dispute Resolution Sub-Committee: Coord. Mayanath Koirala (Members: Durga Paudel, Narayan Adhikari)',
    'fas fa-users', 3
  ).lastInsertRowid);

  const c3Members = [
    ['श्रीराम कुँवर', 'Shriram Kunwar', 'अध्यक्ष', 'Chairperson', 'आयोजना उपभोक्ता समिति', 'Project Users Committee', 'स्थानीय जग्गाधनी नेतृत्व', 'Local landowner leadership', '+977 9846541425', '', 'स्थानीय जग्गाधनी नेतृत्व', 'Local Landowner Leadership', 1, 1],
    ['मायानाथ कोइराला', 'Mayanath Koirala', 'उपाध्यक्ष', 'Vice-Chairperson', 'आयोजना उपभोक्ता समिति', 'Project Users Committee', 'पदाधिकारी तथा विवाद व्यवस्थापन संयोजक', 'Executive & Dispute Resolution Coordinator', '', '', 'पदाधिकारी', 'Executive Member', 0, 2],
    ['खम बहादुर दरै', 'Kham Bahadur Darai', 'सचिव', 'Secretary', 'आयोजना उपभोक्ता समिति', 'Project Users Committee', 'समिति सचिवालय सञ्चालन', 'Committee secretariat operations', '', '', 'आदिवासी दरै समुदाय', 'Indigenous Darai Community', 0, 3],
    ['गायत्री पुडासैनी', 'Gayatri Pudasaini', 'कोषाध्यक्ष', 'Treasurer', 'आयोजना उपभोक्ता समिति', 'Project Users Committee', 'कोष तथा आर्थिक व्यवस्थापन', 'Treasury and financial management', '', '', 'महिला पदाधिकारी', 'Woman Executive Member', 0, 4],
    ['भूमिलाल ढकाल', 'Bhumilal Dhakal', 'सदस्य', 'Member', 'आयोजना उपभोक्ता समिति', 'Project Users Committee', 'सामुदायिक समन्वय', 'Community coordination', '', '', 'सदस्य', 'Member', 0, 5],
    ['फुन नारायण तिवारी', 'Phun Narayan Tiwari', 'सदस्य', 'Member', 'आयोजना उपभोक्ता समिति', 'Project Users Committee', 'सामुदायिक समन्वय', 'Community coordination', '', '', 'सदस्य', 'Member', 0, 6],
    ['धन बहादुर दरै', 'Dhan Bahadur Darai', 'सदस्य', 'Member', 'आयोजना उपभोक्ता समिति', 'Project Users Committee', 'समुदाय प्रतिनिधित्व', 'Community representation', '', '', 'आदिवासी दरै समुदाय', 'Indigenous Darai Community', 0, 7],
    ['होम बहादुर बोटे', 'Hom Bahadur Bote', 'सदस्य', 'Member', 'आयोजना उपभोक्ता समिति', 'Project Users Committee', 'समुदाय प्रतिनिधित्व', 'Community representation', '', '', 'आदिवासी बोटे समुदाय', 'Indigenous Bote Community', 0, 8],
    ['सिता बोटे', 'Sita Bote', 'सदस्य', 'Member', 'आयोजना उपभोक्ता समिति', 'Project Users Committee', 'समुदाय तथा महिला प्रतिनिधित्व', 'Community & women representation', '', '', 'आदिवासी बोटे / महिला', 'Indigenous Bote / Woman', 0, 9],
    ['लक्ष्मी परियार', 'Laxmi Pariyar', 'सदस्य', 'Member', 'आयोजना उपभोक्ता समिति', 'Project Users Committee', 'समावेशी प्रतिनिधित्व', 'Inclusive representation', '', '', 'दलित / महिला प्रतिनिधि', 'Dalit / Woman Representative', 0, 10],
    ['देवका देवी पौडेल', 'Devaka Devi Paudel', 'सदस्य', 'Member', 'आयोजना उपभोक्ता समिति', 'Project Users Committee', 'महिला प्रतिनिधित्व', 'Women representation', '', '', 'महिला प्रतिनिधि', 'Woman Representative', 0, 11],
    ['बाबुराम पौडेल', 'Baburam Paudel', 'सदस्य', 'Member', 'आयोजना उपभोक्ता समिति', 'Project Users Committee', 'सामुदायिक समन्वय', 'Community coordination', '', '', 'सदस्य', 'Member', 0, 12]
  ];
  for (const m of c3Members) insertMember.run(c3, ...m);

  // Committee 4: Project Implementation Unit (PIU)
  const c4 = Number(insertCommittee.run(
    'piu-team',
    'आयोजना कार्यान्वयन इकाई (PIU)', 'Project Implementation Unit (PIU)',
    'इन्जिनियरिङ डिजाइन, लंग शीट, चक्लाबन्दी नक्सा, ठेक्का व्यवस्थापन र प्राविधिक टोली',
    'Dedicated municipal technical team handling engineering design, Long Sheet, cadastral re-plotting, contract supervision, and landowner services',
    'दैनिक प्राविधिक तथा प्रशासनिक कार्य', 'Daily Technical & Administrative Operations',
    '', '', 'fas fa-hard-hat', 4
  ).lastInsertRowid);

  const c4Members = [
    ['ई. रविन्द्र लाल मूल', 'Er. Ravindra Lal Mul', 'आयोजना प्रमुख / वरिष्ठ इन्जिनियर', 'Project Chief / Senior Engineer', 'आयोजना कार्यान्वयन इकाई (PIU)', 'PIU Baireni', 'समग्र प्राविधिक तथा प्रशासनिक नेतृत्व', 'Overall technical and administrative leadership', '+977 9856043491', 'ravindralalmul@gmail.com', 'प्रमुख सम्पर्क अधिकारी', 'Key Contact Official', 1, 1],
    ['ई. कपिल रिजाल', 'Er. Kapil Rijal', 'इन्जिनियर', 'Civil Engineer', 'आयोजना कार्यान्वयन इकाई (PIU)', 'PIU Baireni', 'समग्र आयोजना प्राविधिक, प्रशासनिक, पूर्वाधार तथा निर्माण सुपरिवेक्षण', 'Technical, administrative, infrastructure & construction supervision', '+977 9840245225', 'kapil.landpooling@gmail.com', 'प्रमुख सम्पर्क अधिकारी', 'Key Contact Official', 1, 2],
    ['आ. मन्दिप श्रेष्ठ', 'Ar. Mandeep Shrestha', 'आर्किटेक्ट / इन्जिनियर', 'Architect / Urban Planner', 'आयोजना कार्यान्वयन इकाई (PIU)', 'PIU Baireni', 'शहरी योजना, ब्लक लेआउट तथा डिजाइन', 'Urban planning, block layout and architectural design', '+977 9840091001', 'mandeep.landpooling@gmail.com', 'प्रमुख सम्पर्क अधिकारी', 'Key Contact Official', 1, 3],
    ['ब.स.ई. विकास रिमाल', 'Sr. Sub-Er. Bikash Rimal', 'सब-इन्जिनियर-१', 'Sub-Engineer I', 'आयोजना कार्यान्वयन इकाई (PIU)', 'PIU Baireni', 'फिल्ड निर्माण तथा गुणस्तर सुपरिवेक्षण', 'Field construction and quality supervision', '+977 9846260363', 'civildost77@gmail.com', 'प्रमुख सम्पर्क अधिकारी', 'Key Contact Official', 1, 4],
    ['अमिन रोहित दरै', 'Amin Rohit Darai', 'सर्वेक्षक / अमिन', 'Surveyor / Amin', 'आयोजना कार्यान्वयन इकाई (PIU)', 'PIU Baireni', 'फिल्ड नापजाँच, कित्ताकाट तथा सिमाना सोधपुछ', 'Field surveying, cadastral plotting & boundary inquiries', '+977 9805887533', 'rohit.landpooling@gmail.com', 'कित्ता नापजाँच सम्पर्क', 'Survey Inquiry Contact', 1, 5],
    ['सुर्य कुमारी दरै', 'Surya Kumari Darai', 'कार्यालय सहयोगी', 'Office Assistant', 'आयोजना कार्यान्वयन इकाई (PIU)', 'PIU Baireni', 'कार्यालय व्यवस्थापन तथा सेवा सहयोग', 'Office management and visitor support', '', '', '', '', 0, 6]
  ];
  for (const m of c4Members) insertMember.run(c4, ...m);

  // Committee 5: Monitoring Sub-Committee (PDF p.13)
  const c5 = Number(insertCommittee.run(
    'monitoring-subcommittee',
    'अनुगमन उप-समिति', 'Monitoring Sub-Committee',
    'उपभोक्ता समिति अन्तर्गत गठित निर्माण कार्यको समय, लागत, गुणस्तर र पारदर्शिता अनुगमन गर्ने उप-समिति',
    'Sub-committee under the Users Committee ensuring construction schedule, cost, quality, and transparency oversight',
    'गुणस्तर तथा कार्यप्रगति अनुगमन', 'Quality & Progress Oversight',
    '', '', 'fas fa-clipboard-check', 5
  ).lastInsertRowid);

  const c5Members = [
    ['ऋषिराम ढुंगाना', 'Rishiram Dhungana', 'संयोजक / अध्यक्ष', 'Coordinator / Chair', 'अनुगमन उप-समिति', 'Monitoring Sub-Committee', 'समय, लागत र गुणस्तर अनुगमन नेतृत्व', 'Lead oversight of schedule, cost, and quality', '', '', '', '', 0, 1],
    ['यज्ञप्रसाद गौतम', 'Yagyaprasad Gautam', 'सदस्य', 'Member', 'अनुगमन उप-समिति', 'Monitoring Sub-Committee', 'फिल्ड अनुगमन तथा प्रतिवेदन', 'Field monitoring and reporting', '', '', '', '', 0, 2],
    ['सागर घिमिरे', 'Sagar Ghimire', 'सदस्य', 'Member', 'अनुगमन उप-समिति', 'Monitoring Sub-Committee', 'निर्माण गुणस्तर अनुगमन', 'Construction quality monitoring', '', '', '', '', 0, 3],
    ['अञ्जलि दरै', 'Anjali Darai', 'सदस्य', 'Member', 'अनुगमन उप-समिति', 'Monitoring Sub-Committee', 'समुदाय समन्वय तथा अनुगमन', 'Community coordination and oversight', '', '', 'आदिवासी दरै / महिला', 'Indigenous Darai / Woman', 0, 4],
    ['मनमाया बोटे', 'Manmaya Bote', 'सदस्य', 'Member', 'अनुगमन उप-समिति', 'Monitoring Sub-Committee', 'समुदाय समन्वय तथा अनुगमन', 'Community coordination and oversight', '', '', 'आदिवासी बोटे / महिला', 'Indigenous Bote / Woman', 0, 5]
  ];
  for (const m of c5Members) insertMember.run(c5, ...m);

  // Committee 6: Dispute Management Sub-Committee (PDF p.13)
  const c6 = Number(insertCommittee.run(
    'dispute-subcommittee',
    'विवाद व्यवस्थापन उप-समिति', 'Dispute Management Sub-Committee',
    'उपभोक्ता समिति अन्तर्गत गठित जग्गाधनीबीच उत्पन्न हुने विवाद तथा असहमति समाधान र सहजीकरण गर्ने उप-समिति',
    'Sub-committee under the Users Committee resolving landowner boundary disputes and facilitating consensus',
    'विवाद निरूपण तथा मेलमिलाप', 'Dispute Resolution & Mediation',
    '', '', 'fas fa-scale-balanced', 6
  ).lastInsertRowid);

  const c6Members = [
    ['मायानाथ कोइराला', 'Mayanath Koirala', 'संयोजक', 'Coordinator', 'विवाद व्यवस्थापन उप-समिति', 'Dispute Management Sub-Committee', 'साँध-सीमाना तथा विवाद समाधान नेतृत्व', 'Lead mediation of boundary & parcel disputes', '', '', '', '', 0, 1],
    ['दुर्गा पौडेल', 'Durga Paudel', 'सदस्य', 'Member', 'विवाद व्यवस्थापन उप-समिति', 'Dispute Management Sub-Committee', 'जग्गाधनी मेलमिलाप सहजीकरण', 'Landowner mediation facilitation', '', '', '', '', 0, 2],
    ['नारायण अधिकारी', 'Narayan Adhikari', 'सदस्य', 'Member', 'विवाद व्यवस्थापन उप-समिति', 'Dispute Management Sub-Committee', 'असहमति निरूपण सहयोग', 'Disagreement resolution support', '', '', '', '', 0, 3],
    ['खुम बहादुर दरै', 'Khum Bahadur Darai', 'सदस्य', 'Member', 'विवाद व्यवस्थापन उप-समिति', 'Dispute Management Sub-Committee', 'सामुदायिक मेलमिलाप सहजीकरण', 'Community mediation facilitation', '', '', 'आदिवासी दरै समुदाय', 'Indigenous Darai Community', 0, 4]
  ];
  for (const m of c6Members) insertMember.run(c6, ...m);

  // 9. NOTICES / NEWS (5 authentic items)
  const insertNotice = db.prepare(`
    INSERT INTO notices (
      title_ne, title_en, summary_ne, summary_en, content_ne, content_en,
      note_ne, note_en, category, tag_ne, tag_en, date_bs, date_ad,
      location_ne, location_en, image_url, is_featured, is_ticker, is_published
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  const noticesData = [
    [
      'विश्वप्रसिद्ध अमेरिकी विश्वविद्यालय MIT का शोधकर्ता मिलन चुटानीद्वारा बैरेनी आयोजनाको स्थलगत अध्ययन तथा अनुसन्धान',
      'MIT Researcher Milan Chuttani Conducts Field Study & Academic Research on Baireni Project',
      'नेपाल इन्स्टिच्युट अफ अर्बन एण्ड रिजनल स्टडिज (NIURS) सँगको सहकार्यमा MIT का शोधकर्ता मिलन चुटानीले MISTI दक्षिण एशिया कार्यक्रम अन्तर्गत बैरेनी आयोजनाको स्थलगत शोध तयार गर्नुभएको छ।',
      'In partnership with NIURS, MIT urban planning researcher Milan Chuttani completed an in-depth MISTI South Asia field study documenting Baireni\'s inclusive land pooling model.',
      'नेपाल इन्स्टिच्युट अफ अर्बन एण्ड रिजनल स्टडिज (NIURS) सँगको सहकार्यमा Massachusetts Institute of Technology (MIT) का शहरी योजनाका शोधकर्ता मिलन चुटानी (Mr. Milan Chuttani) ले MISTI दक्षिण एशिया कार्यक्रम अन्तर्गत बैरेनी जग्गा एकीकरण आयोजनाको स्थलगत अध्ययन गर्नुभएको छ। स्थानीय आदिवासी दरै, बोटे तथा बासिन्दाको सहभागितामा भएको यस योजनाबद्ध विकासले विकासोन्मुख विश्वका शहरहरूका लागि अनुकरणीय सन्देश दिएको उहाँको प्रतिवेदनमा उल्लेख छ।',
      'In collaboration with the Nepal Institute of Urban and Regional Studies (NIURS), Massachusetts Institute of Technology (MIT) graduate urban planning researcher Mr. Milan Chuttani conducted field research under the MISTI South Asia Program on the Baireni Land Pooling Project. His final report highlights how participatory planning with indigenous Darai, Bote, and local residents offers a replicable model for developing cities worldwide.',
      'MIT Final Report (७४.७ MB PDF) दस्तावेज खण्डबाट प्रत्यक्ष डाउनलोड गर्न सकिन्छ।',
      'The complete MIT Final Report (74.7 MB PDF) is available for direct download in the Documents section.',
      'research', 'अन्तर्राष्ट्रिय प्राज्ञिक शोध', 'International Research', '२०८१', '2024-09-15',
      'बैरेनी, व्यास-१०', 'Baireni, Vyas-10', '/images/baireni_aerial.jpg', 1, 1
    ],
    [
      'दोस्रो चरणको पूर्वाधार निर्माणका लागि HRB-शिवदेव जेभीसँग सम्झौता',
      'Phase II Infrastructure Construction Contract Signed with HRB-Shivadev JV',
      'काभ्रेस्थित निर्माण व्यवसायी HRB-शिवदेव जेभीसँग दोस्रो चरणको पूर्वाधार निर्माण सम्झौता भई कार्य तीव्र गतिमा अघि बढेको छ।',
      'Contract signed with Dhulikhel-based HRB-Shivadev JV for Phase II road upgrading, drainage, and structural infrastructure works.',
      'आयोजनाको दोस्रो चरण अन्तर्गतका पूर्वाधार निर्माण कार्यका लागि काभ्रे, धुलिखेलस्थित निर्माण व्यवसायी श्री HRB-Shivadev JV सँग सम्झौता भई निर्माण कार्य तीव्र गतिमा अघि बढेको छ। सम्झौता अनुसार सडक स्तरोन्नति, नाला तथा अन्य आवश्यक संरचना निर्माण कार्य भइरहेको छ।',
      'Vyas Municipality has signed the Phase II infrastructure construction contract with M/s HRB-Shivadev JV (Dhulikhel-04, Kavre). Construction of road upgrades, covered tick drains, and supporting municipal structures is progressing rapidly on site.',
      '', '', 'contract', 'निर्माण सम्झौता', 'Construction Contract', '२०८० चैत २५', '2024-04-07',
      'दमौली, तनहुँ', 'Damauli, Tanahun', '/images/baireni_roads.jpg', 1, 0
    ],
    [
      'स्वीकृत विस्तृत योगदान तालिका (Long Sheet) तथा चक्लाबन्दी नक्सा सार्वजनिक',
      'Approved Detailed Contribution Table (Long Sheet) & Cadastral Re-Plotting Map Published',
      'जग्गाधनीहरूको योगदान प्रतिशत र प्रस्तावित घडेरी बाँडफाँडको विस्तृत विवरण सर्वसाधारणको जानकारीका लागि सार्वजनिक गरिएको छ।',
      'Public release of the approved contribution percentages and proposed re-plotted parcel allocations for all 252 beneficiary landowners.',
      'जग्गा एकीकरण आयोजना अन्तर्गत २५२ लाभग्राही जग्गाधनीहरूको योगदान प्रतिशत, प्रस्तावित चारकिल्ला र क्षेत्रफलको लंग शीट सार्वजनिक गरिएको छ। यसले जग्गाधनीहरूलाई आफ्नो प्रस्तावित घडेरीको स्पष्ट जानकारी र पारदर्शिता प्रदान गरेको छ।',
      'The detailed Long Sheet specifying land contribution percentages, proposed plot boundaries, and final net areas for all 252 beneficiary landowners has been publicly released alongside the approved cadastral re-plotting map, ensuring full transparency.',
      '', '', 'notice', 'सार्वजनिक सूचना', 'Public Notice', '२०८० भदौ १३', '2023-08-30',
      'बैरेनी, व्यास-१०', 'Baireni, Vyas-10', '/images/baireni_masterplan.jpg', 0, 0
    ],
    [
      'नेपालका विभिन्न ८ भन्दा बढी पालिकाहरूको टोलीद्वारा बैरेनी आयोजनाको स्थलगत अवलोकन',
      'Delegations from Over 8 Nepalese Municipalities Visit Baireni for Field Exposure',
      'भानु, शुक्लागण्डकी, सुन्दरबजार, नार्पा भूमि, कावासोती, रोशी, खुम्बु पासाङल्हामु तथा विरेन्द्रनगर नगरपालिकाका प्रतिनिधिहरूले स्थलगत अवलोकन गरेका छन्।',
      'Elected representatives, CAOs, engineers, and landowners from 8+ municipalities visited Baireni to study and replicate its locally-led land pooling model.',
      'भानु, शुक्लागण्डकी, सुन्दरबजार, नार्पा भूमि, कावासोती, रोशी, खुम्बु पासाङल्हामु तथा विरेन्द्रनगर नगरपालिकाका जनप्रतिनिधि, प्रमुख प्रशासकीय अधिकृत, इन्जिनियर तथा जग्गाधनीहरूको प्रतिनिधि मण्डलले बैरेनी जग्गा एकीकरण आयोजनाको प्रत्यक्ष स्थलगत अवलोकन गरी आफ्नो पालिकामा पनि यो मोडेल लागु गर्ने प्रतिबद्धता जनाएका छन्।',
      'Delegations comprising mayors, chief administrative officers, engineers, and landowners from Bhanu, Shuklagandaki, Sundarbazar, Narpa Bhumi, Kawasoti, Roshi, Khumbu Pasanglhamu, and Birendranagar municipalities conducted field observation visits to Baireni and expressed commitment to replicating this model in their municipalities.',
      '', '', 'visit', 'अध्ययन अवलोकन', 'Study Tour', '२०८०-२०८१', '2024-06-10',
      'बैरेनी, व्यास-१०', 'Baireni, Vyas-10', '', 0, 0
    ],
    [
      'बैरेनी जग्गा एकीकरण आयोजना (प्रथम चरण) नेपाल सरकारबाट स्वीकृत भई राजपत्रमा प्रकाशित',
      'Baireni Land Pooling Project (Phase I) Approved by Government of Nepal & Published in Nepal Gazette',
      'शहरी विकास मन्त्रालयको सिफारिसमा नेपाल सरकारबाट स्वीकृत भई बैरेनी जग्गा एकीकरण आयोजना (२६१ रोपनी) नेपाल राजपत्रमा प्रकाशित भएको छ।',
      'Officially approved by the Government of Nepal upon recommendation of the Ministry of Urban Development and gazetted across 261 Ropani.',
      'शहरी विकास मन्त्रालयको सिफारिसमा नेपाल सरकारबाट स्वीकृत भएपछि बैरेनी जग्गा एकीकरण आयोजना प्रथम चरण (२६१ रोपनी) को सूचना नेपाल राजपत्रमा प्रकाशित भई आयोजनाले पूर्ण वैधानिक स्वरूप प्राप्त गरेको छ।',
      'Following approval by the Government of Nepal on the recommendation of the Ministry of Urban Development, the Phase I Baireni Land Pooling Project (261 Ropani) was officially published in the Nepal Gazette, granting full statutory authority for implementation.',
      '', '', 'gazette', 'नेपाल राजपत्र', 'Nepal Gazette', '२०७८ फागुन ०२', '2022-02-14',
      'काठमाडौँ / तनहुँ', 'Kathmandu / Tanahun', '', 0, 1
    ]
  ];
  for (const n of noticesData) insertNotice.run(...n);

  // 10. DOCUMENTS (Publications + Legal Framework + Forms)
  const insertDoc = db.prepare(`
    INSERT INTO documents (
      title_ne, title_en, description_ne, description_en, category, category_label_ne, category_label_en,
      file_url, file_name, file_size, mime_type, icon, is_featured, published_date_bs, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const docsData = [
    // Publications & Reports
    [
      'Baireni Land Pooling Project - Final Report (Vyas-MISTI-NIURS)',
      'Baireni Land Pooling Project - Final Report (Vyas-MISTI-NIURS)',
      'Massachusetts Institute of Technology (MIT) का शहरी योजनाका शोधकर्ता मिलन चुटानी (Mr. Milan Chuttani) द्वारा स्थलगत अध्ययन गरी तयार पारिएको विशेष अनुसन्धान शोध प्रतिवेदन',
      'Comprehensive field research report prepared by MIT urban planning researcher Mr. Milan Chuttani under the MISTI South Asia Program in collaboration with Vyas Municipality and NIURS.',
      'report', 'अन्तर्राष्ट्रिय अनुसन्धान प्रतिवेदन', 'International Research Report',
      '/Documents/Baireni%20Land%20Pooling%20Project%20-%20Final%20Report%20(Vyas-MISTI-NIURS)%20(1).pdf',
      'Baireni_Land_Pooling_Project_MIT_Final_Report.pdf', '74.7 MB', 'application/pdf', 'fas fa-university', 1, '२०८१', 1
    ],
    [
      'बैरेनी जग्गा एकीकरण आयोजना: व्यास नगर दर्पण विशेष आलेख',
      'Baireni Land Pooling Project: Vyas Nagar Darpan Special Article',
      'दिगो र व्यवस्थित शहरी विकास तर्फ व्यास नगरपालिकाको प्रयोग — आधिकारिक प्रकाशन',
      'Vyas Municipality\'s Experiment Toward Sustainable and Planned Urban Development — Official Municipal Publication.',
      'publication', 'आधिकारिक प्रकाशन', 'Official Publication',
      '/Documents/baireni_vyas_nagar_darpan.pdf',
      'baireni_vyas_nagar_darpan.pdf', '2.8 MB', 'application/pdf', 'fas fa-book', 1, '२०८१', 2
    ],
    [
      'नेपाल राजपत्र प्रकाशन (२०७८ फागुन ०२)',
      'Nepal Gazette Publication (2078 Falgun 02 BS)',
      'नेपाल सरकार, शहरी विकास मन्त्रालयबाट स्वीकृत आयोजनाको आधिकारिक राजपत्र सूचना',
      'Official Nepal Gazette notification approved by the Government of Nepal, Ministry of Urban Development.',
      'publication', 'नेपाल राजपत्र', 'Nepal Gazette',
      '/project_doc.pdf',
      'nepal_gazette_baireni_2078.pdf', '1.4 MB', 'application/pdf', 'fas fa-file-pdf', 1, '२०७८ फागुन ०२', 3
    ],
    [
      'स्वीकृत चक्लाबन्दी नक्सा (Cadastral Re-Plotting Map)',
      'Approved Cadastral Re-Plotting Masterplan Map',
      '८, ७, ६, ४ मिटर सडक सञ्जाल, ढल, खुला पार्क र विकसित घडेरीको प्राविधिक ब्लक प्लान',
      'Technical block plan depicting 8m/7m/6m/4m road corridors, open parks, and serviced residential plots.',
      'map', 'स्वीकृत नक्सा', 'Approved Masterplan',
      '/images/baireni_masterplan.jpg',
      'baireni_masterplan.jpg', '1.2 MB', 'image/jpeg', 'fas fa-map-marked-alt', 1, '२०८० भदौ १३', 4
    ],
    [
      'विस्तृत योगदान तालिका (Long Sheet)',
      'Detailed Land Contribution Table (Long Sheet)',
      '२५२ जग्गाधनीहरूको स्वीकृत योगदान प्रतिशत तथा कित्ता बाँडफाँड तालिका (PIU कार्यालयमा उपलब्ध)',
      'Approved contribution percentage and parcel allocation schedule for all 252 landowners (available for inspection at PIU Office).',
      'publication', 'योगदान तालिका', 'Contribution Schedule',
      '/Documents/baireni_vyas_nagar_darpan.pdf',
      'baireni_long_sheet_summary.pdf', '2.8 MB', 'application/pdf', 'fas fa-table', 0, '२०८० भदौ १३', 5
    ],
    // Legal & Policy Framework (16 entries from documents.html)
    ['नगर विकास ऐन, २०४५', 'Town Development Act, 2045 BS (1988)', 'जग्गा एकीकरण आयोजना सञ्चालन गर्ने, चारकिल्ला तोक्ने र आयोजना क्षेत्रको जग्गा रोक्का गर्ने मुख्य कानुनी आधार प्रदान गर्ने।', 'Primary statutory framework authorizing land pooling projects, boundary demarcation, and project-area land freeze.', 'legal', 'शहरी विकास तथा योजना, मापदण्ड', 'Urban Development & Planning', 'https://lawcommission.gov.np/content/12182/12182-urban-development-act-2045/', '', '', 'text/html', 'fas fa-balance-scale', 0, '२०४५', 10],
    ['नगर विकास निर्देशिका, २०६१', 'Town Development Directives, 2061 BS', 'जग्गाधनीको मन्जुरी लिने, विकसित घडेरी फिर्ता गर्ने र आयोजना सञ्चालनको विस्तृत कार्यविधि।', 'Detailed operational directives for securing landowner consent, project execution, and returning developed plots.', 'legal', 'शहरी विकास तथा योजना, मापदण्ड', 'Urban Development & Planning', 'https://giwmscdnone.gov.np/media/pdf_upload/nagar-bikas-nirdeshika-2061_fp2gfha.pdf', 'nagar-bikas-nirdeshika-2061.pdf', '', 'application/pdf', 'fas fa-balance-scale', 0, '२०६१', 11],
    ['काठमाडौँ उपत्यका विकास प्राधिकरण ऐन, २०३९', 'Kathmandu Valley Development Authority Act, 2039 BS', 'जग्गा विकास र भौतिक योजना स्वीकृत गर्ने प्राविधिक आधार तथा अधिकार।', 'Technical reference and authority for physical planning and land development approval.', 'legal', 'शहरी विकास तथा योजना, मापदण्ड', 'Urban Development & Planning', 'https://ktm.kvda.gov.np/rules/Kvda-Act-2045-1752472898.pdf', 'Kvda-Act-2045.pdf', '', 'application/pdf', 'fas fa-balance-scale', 0, '२०३९', 12],
    ['शहरी विकास तथा भवन निर्माण मापदण्ड, २०७२', 'Urban Development & Building Construction Bylaws, 2072 BS', 'जग्गा एकीकरण आयोजनामा भवन तथा पूर्वाधार विकासका लागि न्यूनतम प्राविधिक मापदण्ड निर्धारण गर्ने।', 'Establishes minimum technical standards for roads, setbacks, buildings, and urban infrastructure.', 'legal', 'शहरी विकास तथा योजना, मापदण्ड', 'Urban Development & Planning', 'https://www.lsmcebps.gov.np/UploadFiles/Basti-Bikash-Mapdanda-2072.pdf', 'Basti-Bikash-Mapdanda-2072.pdf', '', 'application/pdf', 'fas fa-balance-scale', 0, '२०७२', 13],
    ['स्थानीय सरकार सञ्चालन ऐन, २०७४', 'Local Government Operation Act, 2074 BS (2017)', 'नगरपालिकालाई आफ्नो क्षेत्रभित्र जग्गा विकास (Land Development) कार्यक्रम सञ्चालन गर्ने संवैधानिक तथा कानुनी अधिकार।', 'Grants municipalities statutory authority to plan and implement land development programs within their jurisdiction.', 'legal', 'स्थानीय शासन', 'Local Governance', 'https://lawcommission.gov.np/content/12760/12760-local-government-regu-/', '', '', 'text/html', 'fas fa-landmark', 0, '२०७४', 14],
    ['स्थानीय स्वायत्त शासन ऐन, २०५५', 'Local Self-Governance Act, 2055 BS', 'स्थानीय तहलाई आफ्नो क्षेत्रमा जग्गा विकास तथा शहरी योजना कार्य सञ्चालन गर्ने आधार।', 'Historical legal foundation empowering local bodies in urban planning and land management.', 'legal', 'स्थानीय शासन', 'Local Governance', 'https://lawcommission.gov.np/content/13466/local-pricemason-act--2055/', '', '', 'text/html', 'fas fa-landmark', 0, '२०५५', 15],
    ['मालपोत ऐन, २०३४ तथा मालपोत नियमावली, २०३६', 'Land Revenue Act, 2034 BS & Rules, 2036 BS', 'आयोजना क्षेत्रको जग्गाको स्वामित्व स्रेस्ता कायम गर्ने, दाखिल खारेज र स्रेस्ता अद्यावधिक गर्ने।', 'Governs land ownership registration, title transfers, and record reconciliation within the project area.', 'legal', 'भूमि प्रशासन (मालपोत र नापी)', 'Land Administration', 'https://lawcommission.gov.np/content/12862/12862-land-revenue-act-1978/', '', '', 'text/html', 'fas fa-file-contract', 0, '२०३४', 16],
    ['जग्गा (नाप जाँच) ऐन, २०१९ तथा नियमावली, २०५८', 'Land (Survey & Measurement) Act, 2019 BS & Rules, 2058 BS', 'आयोजनाको सिमाना छुट्याउने, कित्ताकाट गर्ने र नयाँ नक्सा (Block Plan) अनुसार नक्सा पास गर्ने।', 'Regulates cadastral surveying, parcel subdivision, and approval of re-plotted block plans.', 'legal', 'भूमि प्रशासन (मालपोत र नापी)', 'Land Administration', 'https://lawcommission.gov.np/content/12777/12777-land-survey-and-measurement/', '', '', 'text/html', 'fas fa-file-contract', 0, '२०१९', 17],
    ['भू-उपयोग ऐन, २०७६ तथा नियमावली, २०७९', 'Land Use Act, 2076 BS & Regulations, 2079 BS', 'जग्गाको वर्गीकरण (आवासीय, कृषि, व्यावसायिक आदि) र सोही अनुसारको उपयोग सुनिश्चित गर्ने।', 'Ensures scientific classification and regulated utilization of residential, commercial, and open space zones.', 'legal', 'भूमि प्रशासन (मालपोत र नापी)', 'Land Administration', 'https://www.moljpa.gov.np/public/uploads/51a0427b-815e-496b-954f-909afd882c04.pdf', 'Land-Use-Act-2076.pdf', '', 'application/pdf', 'fas fa-file-contract', 0, '२०७६', 18],
    ['भूमि प्रशासन निर्देशिका, २०८१', 'Land Administration Directive, 2081 BS', 'जग्गा एकीकरण आयोजनामा जग्गा प्रशासनसम्बन्धी कार्यहरूलाई व्यवस्थित र सहजीकरण गर्ने।', 'Streamlines land administration workflows specific to land pooling projects.', 'legal', 'भूमि प्रशासन (मालपोत र नापी)', 'Land Administration', 'https://dolma.gov.np/pages/guidelines1-all-8/', '', '', 'text/html', 'fas fa-file-contract', 0, '२०८१', 19],
    ['भूमि सम्बन्धी ऐन, २०२१ तथा भूमिसुधार ऐन, २०२१', 'Lands Act, 2021 BS & Land Reform Act, 2021 BS', 'जग्गाको स्वामित्व, हदबन्दी तथा मोहियानी हक सम्बन्धी विवाद समाधान गर्न।', 'Provides legal basis for resolving land ceiling, ownership, and tenancy rights disputes.', 'legal', 'भूमि प्रशासन (मालपोत र नापी)', 'Land Administration', 'https://lawcommission.gov.np/content/12780/12780-lands-act-1964/', '', '', 'text/html', 'fas fa-file-contract', 0, '२०२१', 20],
    ['गुठी संस्थान ऐन, २०३३', 'Guthi Corporation Act, 2033 BS', 'आयोजना क्षेत्रभित्र गुठी जग्गा परेमा त्यसको व्यवस्थापन र क्षतिपूर्ति वा सट्टापट्टा सम्बन्धी व्यवस्था।', 'Governs management, compensation, or land exchange for Guthi trust parcels inside project boundaries.', 'legal', 'गुठी तथा विशेष जग्गा', 'Guthi & Special Land', 'https://lawcommission.gov.np/content/12896/12896-the-guthi-corporation-act-197/', '', '', 'text/html', 'fas fa-gopuram', 0, '२०३३', 21],
    ['गुठी जग्गामा बाटो कायम गर्ने कार्यविधि, २०७३', 'Procedure for Establishing Roads on Guthi Land, 2073 BS', 'आयोजना भित्रका गुठी जग्गामा बाटो खोल्न पर्ने भएमा सो जग्गा एकीकरणका लागि गुठी संस्थानको सहमति सम्बन्धी व्यवस्था।', 'Specifies consent procedures with Guthi Sansthan when opening road corridors across Guthi parcels.', 'legal', 'गुठी तथा विशेष जग्गा', 'Guthi & Special Land', '', '', '', 'text/plain', 'fas fa-gopuram', 0, '२०७३', 22],
    ['वातावरण संरक्षण ऐन, २०७६ तथा नियमावली २०७७', 'Environment Protection Act, 2076 BS & Rules, 2077 BS', 'आयोजनाको वातावरणीय पक्षको अध्ययन गरी वातावरणीय सम्भाव्यताका लागि आधार प्रदान गर्ने।', 'Mandates environmental impact screening and sustainable ecological safeguards.', 'legal', 'वातावरण संरक्षण', 'Environment Protection', 'https://mofe.gov.np/content/20/environment-conservation-an-204/', '', '', 'text/html', 'fas fa-leaf', 0, '२०७६', 23],
    ['सार्वजनिक खरिद ऐन, २०६३ तथा नियमावली २०६४', 'Public Procurement Act, 2063 BS & Rules, 2064 BS', 'सडक, नाला, बिजुली जस्ता पूर्वाधार निर्माणका लागि बोलपत्र आह्वान, ठेक्का प्रक्रिया, खरिद सम्झौता र मूल्याङ्कन व्यवस्थापन गर्ने।', 'Governs transparent competitive bidding, contractor selection, and infrastructure procurement contracts.', 'legal', 'सार्वजनिक खरिद', 'Public Procurement', 'https://giwmscdnone.gov.np/media/pdf_upload/8.%E0%A4%B8%E0%A4%BE%E0%A4%B0%E0%A5%8D%E0%A4%B5%E0%A4%9C%E0%A4%A8%E0%A4%BF%E0%A4%95%20%E0%A4%96%E0%A4%B0%E0%A4%BF%E0%A4%A6%20%E0%A4%90%E0%A4%A8%2C%20%E0%A5%A8%E0%A5%A6%E0%A5%AC%E0%A5%A9_dsrretl.pdf', 'Public-Procurement-Act-2063.pdf', '', 'application/pdf', 'fas fa-gavel', 0, '२०६३', 24],
    ['जग्गा एकीकरण आयोजना सञ्चालन कार्यविधि सन्दर्भ पुस्तिका, २०७२', 'Land Pooling Project Implementation Reference Manual, 2072 BS', 'जग्गा एकीकरण आयोजना कार्यान्वयन गर्न अवधारणा देखि अन्तिम हस्तान्तरण सम्म सहयोगी प्राविधिक सन्दर्भ सामग्री प्रदान गर्ने।', 'End-to-end technical reference handbook covering all 14 phases from concept to final handover.', 'legal', 'सन्दर्भ पुस्तिका', 'Reference Manual', 'https://ntpco.dudbc.gov.np/content/7805/7805-%E0%A4%9C%E0%A4%97%E0%A4%97-%E0%A4%8F%E0%A4%95%E0%A4%95%E0%A4%B0%E0%A4%A3-%E0%A4%86%E0%A4%AF%E0%A4%9C%E0%A4%A8-%E0%A4%B8%E0%A4%9A%E0%A4%B2%E0%A4%A8-%E0%A4%95%E0%A4%B0/', '', '', 'text/html', 'fas fa-book-open', 0, '२०७२', 25],
    // Landowner Forms (4)
    ['जग्गाधनी सहमति फाराम (फाराम नं. १)', 'Landowner Consent Form (Form No. 1)', 'आयोजनामा सामेल हुन कम्तीमा ५१% जग्गाधनीले भर्ने आधिकारिक सहमति पत्र (PIU कार्यालयमा उपलब्ध)', 'Official written consent form for landowner participation in the land pooling scheme (available at PIU Office).', 'form', 'आवेदन फाराम', 'Application Form', '', '', '', 'application/pdf', 'fas fa-file-alt', 0, '२०८०', 30],
    ['स्रेस्ता तथा कित्ता प्रमाणीकरण निवेदन', 'Land Record & Parcel Verification Application', 'साविक कित्ता र क्षेत्रफल मिलानका लागि मालपोत तथा नापी निवेदन ढाँचा', 'Application format for verifying original parcel numbers and reconciling area records with Land Revenue & Survey offices.', 'form', 'आवेदन फाराम', 'Application Form', '', '', '', 'application/pdf', 'fas fa-file-invoice', 0, '२०८०', 31],
    ['विवाद निरूपण तथा सुझाव दर्ता फाराम', 'Dispute Resolution & Grievance Registration Form', 'विवाद व्यवस्थापन उप-समिति समक्ष पेश गर्ने आधिकारिक निवेदन (अनलाइन गुनासो पोर्टलबाट पनि दर्ता गर्न सकिन्छ)', 'Official application submitted to the Dispute Resolution Sub-Committee (can also be filed online via Contact & Grievance Portal).', 'form', 'आवेदन फाराम', 'Application Form', '', '', '', 'application/pdf', 'fas fa-comment-dots', 0, '२०८०', 32],
    ['जग्गाधनी प्रमाण पुर्जा (लालपुर्जा) प्राप्ति फाराम', 'Land Ownership Certificate (Lalpurja) Collection Form', 'विकसित घडेरीको नयाँ लालपुर्जा बुझिलिन आवश्यक कागजात सूची र आवेदन ढाँचा', 'Checklist of required documents and application format to collect the new Lalpurja for developed plots.', 'form', 'आवेदन फाराम', 'Application Form', '', '', '', 'application/pdf', 'fas fa-id-card', 0, '२०८१', 33]
  ];
  for (const d of docsData) insertDoc.run(...d);

  // 11. GALLERY PHOTOS (from gallery_photos/manifest.json)
  const manifestPath = path.join(__dirname, '..', 'gallery_photos', 'manifest.json');
  let manifestFiles = [];
  if (fs.existsSync(manifestPath)) {
    manifestFiles = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  }

  const insertPhoto = db.prepare(`
    INSERT INTO gallery_photos (title_ne, title_en, caption_ne, caption_en, category, image_url, filename, is_featured, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const specialPhotoMeta = {
    'baireni_aerial.jpg': ['बैरेनी आयोजना क्षेत्रको हवाई दृश्य', 'Aerial View of Baireni Project Site', 'मादी नदीको डिल र व्यास मार्ग बीचको २६१ रोपनी आयोजना क्षेत्र', '261-Ropani project site situated between Vyas Marg and Madi River bank', 'aerial', 1],
    'baireni_masterplan.jpg': ['स्वीकृत चक्लाबन्दी मास्टरप्लान नक्सा', 'Approved Cadastral Masterplan Map', 'आवासीय घडेरी, सडक सञ्जाल र खुला पार्कको स्वीकृत नक्सा', 'Approved block layout showing residential plots, road corridors, and public parks', 'masterplan', 1],
    'baireni_roads.jpg': ['सडक तथा पूर्वाधार निर्माण दृश्य', 'Road & Infrastructure Construction', 'कालोपत्रे सडक, नाला कभर तथा बिजुली पोल विस्तार कार्य', 'Road sub-grade, covered tick drains, and PSC electric pole expansion', 'roads', 1],
    'baireni_site_ground.jpg': ['बैरेनी आयोजना स्थलको धरातलीय दृश्य', 'Baireni Project Ground View', 'निर्माणाधीन आयोजना क्षेत्रको स्थलगत अवस्था', 'On-site ground view of ongoing land development works', 'site', 1],
    'Drain formworks.jpg': ['आरसीसी टिक ड्रेन नाला निर्माण कार्य', 'RCC Tick-Drain Formwork Construction', 'सडक छेउमा वर्षात पानी निकासका लागि आरसीसी नाला ढलान तयारी', 'Formwork preparation for roadside RCC stormwater tick-drain construction', 'construction', 1],
    'office building.jpg': ['आयोजना कार्यान्वयन इकाई (PIU) भवन', 'Project Implementation Unit (PIU) Building', 'बैरेनी आयोजना स्थलमा निर्मित १,२७० वर्गफिटको प्रि-फ्याब कार्यालय भवन', '1,270 sq.ft prefabricated PIU field office located inside the project site', 'office', 1]
  };

  manifestFiles.forEach((filename, idx) => {
    const encoded = encodeURIComponent(filename).replace(/%2F/g, '/');
    const imageUrl = `/gallery_photos/${encoded}`;
    if (specialPhotoMeta[filename]) {
      const [tNe, tEn, cNe, cEn, cat, feat] = specialPhotoMeta[filename];
      insertPhoto.run(tNe, tEn, cNe, cEn, cat, imageUrl, filename, feat, idx + 1);
    } else if (filename.startsWith('IMG-')) {
      insertPhoto.run(
        `स्थलगत निर्माण प्रगति तस्बिर #${idx + 1}`,
        `Site Construction Progress Photo #${idx + 1}`,
        'बैरेनी जग्गा एकीकरण आयोजनाको पूर्वाधार निर्माण तथा स्थलगत गतिविधि',
        'On-site infrastructure construction and field activities at Baireni Land Pooling Project',
        'construction', imageUrl, filename, 0, idx + 1
      );
    } else {
      insertPhoto.run(
        `बैरेनी आयोजना स्थलगत तस्बिर #${idx + 1}`,
        `Baireni Project Field Photo #${idx + 1}`,
        'बैरेनी जग्गा एकीकरण आयोजना, व्यास-१०, तनहुँ',
        'Baireni Land Pooling Project, Vyas-10, Tanahun',
        'site', imageUrl, filename, 0, idx + 1
      );
    }
  });

  // 12. SAMPLE GRIEVANCES (2 realistic records)
  const insertGrievance = db.prepare(`
    INSERT INTO grievances (
      ticket_no, user_id, full_name, phone, email, ward_no, kitta_no,
      category, subject, message, status, admin_reply, replied_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertGrievance.run(
    'BLP-2083-0001',
    citizenId,
    'राम बहादुर दरै',
    '+977 9846123456',
    'citizen@baireni.gov.np',
    '10',
    '142',
    'kitta',
    'साविक कित्ता नं. १४२ को नयाँ लालपुर्जा तथा सिमाना यकिन सम्बन्धी',
    'मेरो साविक कित्ता नं. १४२ को विकसित घडेरीको लंग शीट अनुसारको क्षेत्रफल र नयाँ लालपुर्जा वितरण कहिले सुरु हुन्छ? कृपया जानकारी पाउँ।',
    'in_review',
    'तपाईंको साविक कित्ता नं. १४२ को स्रेस्ता मिलान फाइल नापी तथा मालपोत कार्यालय तनहुँमा पठाइसकिएको छ। स्थलगत सिमाना यकिनका लागि PIU कार्यालयका अमिन रोहित दरै (+977 9805887533) सँग सम्पर्क गर्न सक्नुहुन्छ।',
    '2026-04-05 11:30:00'
  );

  insertGrievance.run(
    'BLP-2083-0002',
    null,
    'सीता देवी पौडेल',
    '+977 9846234567',
    'sita.paudel@example.com',
    '10',
    '215',
    'infra',
    '६ मिटर भित्री सडकको टिक ड्रेन कभर स्ल्याब जडान बारे',
    'ब्लक बी तर्फको ६ मिटर भित्री सडकमा नाला ढलान सकिएको छ तर कभर स्ल्याब राख्ने कार्य बाँकी रहेकाले छिटो सम्पन्न गरिदिन अनुरोध गर्दछु।',
    'pending',
    '',
    ''
  );

  // Sample bookmark for demo citizen
  db.prepare(`INSERT INTO bookmarks (user_id, item_type, item_id) VALUES (?, 'notice', 1)`).run(citizenId);
  db.prepare(`INSERT INTO bookmarks (user_id, item_type, item_id) VALUES (?, 'document', 1)`).run(citizenId);

  // 13. PROJECT PROFILE (single row id = 1)
  const totalSqm = 133582.21;
  const totalBkd = NepalArea.sqmToBkd(totalSqm);
  db.prepare(`
    INSERT INTO project_profile (
      id, project_name_ne, project_name_en, phase_ne, phase_en,
      province_ne, province_en, district_ne, district_en,
      municipality_ne, municipality_en, ward_no, location_ne, location_en,
      legal_basis_ne, legal_basis_en, gazette_date_bs, gazette_date_ad, gazette_ref,
      total_area_sqm, total_area_rapd_ne, total_area_rapd_en, total_area_bkd_ne, total_area_bkd_en,
      original_parcels, developed_plots, beneficiary_families, sales_plots_count, avg_deduction_pct,
      total_cost_npr, municipal_seed_pct, tdf_loan_pct, federal_grant_npr,
      project_status_ne, project_status_en,
      boundary_east_ne, boundary_east_en, boundary_west_ne, boundary_west_en,
      boundary_north_ne, boundary_north_en, boundary_south_ne, boundary_south_en,
      gps_lat, gps_lng, google_maps_url
    ) VALUES (
      1, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?
    )
  `).run(
    'बैरेनी जग्गा एकीकरण आयोजना', 'Baireni Land Pooling Project',
    'प्रथम चरण', 'Phase - I',
    'गण्डकी प्रदेश', 'Gandaki Province',
    'तनहुँ जिल्ला', 'Tanahun District',
    'व्यास नगरपालिका', 'Vyas Municipality',
    '10',
    'बैरेनी, व्यास नगरपालिका-१० (भोर्लेटार चोकबाट करिब ४ कि.मी. उत्तर)',
    'Baireni, Vyas Municipality-10 (approx. 4 km north of Bhorletar Chowk)',
    'नगर विकास ऐन, २०४५ तथा स्थानीय सरकार सञ्चालन ऐन, २०७४',
    'Town Development Act 2045 BS & Local Government Operation Act 2074 BS',
    '२०७८ फागुन ०२', '2022-02-14', 'नेपाल राजपत्र खण्ड ७१, संख्या ५४',
    totalSqm, '२६२-९-१-० रोपनी', '262-9-1-0 Ropani',
    `${totalBkd.ne} बिघा`, `${totalBkd.en} Bigha`,
    347, 247, 231, 16, 32.14,
    96248522.21, 30, 70, 30000000,
    'जग्गा फिर्ता चरण, पूर्वाधार निर्माण करिब सम्पन्न',
    'Land Return Phase, Infrastructure Near Completion',
    'व्यास मार्गदेखि करिब ५० मिटर भित्र', 'Approx. 50m inward from Vyas Marg',
    'मादी नदी कटानको माथिल्लो डिल', 'Upper ridge formed by Madi River bank',
    'बोटेनी खोल्सी', 'Boteni Kholsi (Stream)',
    'बोटे गाउँ जाने ९ मिटर पक्की सडक', '9m paved road leading to Bote Gaun',
    27.9972881, 84.2539553, 'https://maps.app.goo.gl/1mKsbAi3sd88psxE6'
  );

  // 14. LAND PARCELS (कित्ता / Long Sheet Registry sample rows)
  const insertParcel = db.prepare(`
    INSERT INTO land_parcels (
      sabik_ward, sabik_kitta_no, map_sheet_no, owner_name_ne, owner_name_en, phone,
      land_type, original_area_sqm, original_area_rapd, original_area_bkd,
      deduction_pct, returned_area_sqm, returned_area_rapd, returned_area_bkd,
      new_block_no, new_plot_no, new_kitta_no, road_width_m,
      lalpurja_status, lalpurja_no, remarks_ne, remarks_en, is_public_visible
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  const parcelSeeds = [
    ['10', '142', '104-0852-12', 'राम बहादुर दरै', 'Ram Bahadur Darai', '+977 9846123456', 'raikar', 625.40, 32.0, 'B', '14', '1042', 7, 'shresta_matched', '', 'नापी तथा मालपोत स्रेस्ता मिलान भइसकेको', 'Survey and Land Revenue record reconciled'],
    ['10', '118', '104-0852-11', 'श्रीराम कुँवर', 'Shriram Kunwar', '+977 9846541425', 'raikar', 1017.47, 34.0, 'A', '03', '1008', 8, 'lalpurja_issued', 'TN-10-2083-0041', 'नयाँ लालपुर्जा वितरण सम्पन्न', 'New Lalpurja issued'],
    ['10', '215', '104-0852-14', 'सीता देवी पौडेल', 'Sita Devi Paudel', '+977 9846234567', 'raikar', 480.25, 30.0, 'B', '22', '1065', 6, 'survey_verified', '', 'स्थलगत सिमाना यकिन सम्पन्न', 'Field boundary demarcation verified'],
    ['10', '289', '104-0852-15', 'खम बहादुर दरै', 'Kham Bahadur Darai', '+977 9846311223', 'raikar', 763.10, 32.5, 'C', '09', '1093', 7, 'shresta_matched', '', 'चक्लाबन्दी नक्सा अनुसार स्रेस्ता कायम', 'Record aligned with approved block plan'],
    ['10', '304', '104-0852-16', 'होम बहादुर बोटे', 'Hom Bahadur Bote', '+977 9846455667', 'raikar', 355.80, 26.0, 'D', '05', '1118', 4, 'pending', '', 'सानो कित्ता योगदान सहुलियत लागू, प्रमाणीकरण बाँकी', 'Small-plot deduction relief applied; verification pending'],
    ['10', '077', '104-0852-09', 'बैरेनी धार्मिक गुठी (प्रतिनिधि: भूमिलाल ढकाल)', 'Baireni Religious Guthi (Rep: Bhumilal Dhakal)', '', 'guthi', 890.50, 31.0, 'A', '17', '1027', 8, 'survey_verified', '', 'गुठी संस्थान ऐन २०३३ बमोजिम सहमति प्रक्रिया', 'Consent process per Guthi Corporation Act 2033 BS']
  ];
  for (const p of parcelSeeds) {
    const [ward, kitta, sheet, nameNe, nameEn, phone, landType, origSqm, dedPct, blockNo, plotNo, newKitta, roadW, status, lpNo, remNe, remEn] = p;
    const origRapd = NepalArea.sqmToRapd(origSqm);
    const origBkd = NepalArea.sqmToBkd(origSqm);
    const retSqm = Math.round(origSqm * (1 - dedPct / 100) * 100) / 100;
    const retRapd = NepalArea.sqmToRapd(retSqm);
    const retBkd = NepalArea.sqmToBkd(retSqm);
    insertParcel.run(
      ward, kitta, sheet, nameNe, nameEn, phone, landType,
      origSqm, origRapd.en, origBkd.en,
      dedPct, retSqm, retRapd.en, retBkd.en,
      blockNo, plotNo, newKitta, roadW,
      status, lpNo, remNe, remEn
    );
  }

  // 15. FINANCIAL RECORDS
  const insertFinancial = db.prepare(`
    INSERT INTO financial_records (
      record_type, title_ne, title_en, fiscal_year_bs, category_ne, category_en,
      planned_amount_npr, actual_amount_npr, percentage, status_ne, status_en,
      remarks_ne, remarks_en, is_visible, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);

  const financialData = [
    ['expenditure', 'कुल स्वीकृत आयोजना लागत', 'Total Approved Project Cost', '२०७९–२०८३', 'समग्र बजेट', 'Overall Budget', 96248522.21, 78500000, 100, 'कार्यान्वयनमा', 'In Execution', 'सडक, ढल, खानेपानी, विद्युतीकरण तथा PIU कार्यालय सहित', 'Includes roads, drainage, water supply, electrification & PIU office', 1],
    ['funding_source', 'व्यास नगरपालिका (३०% बिँज पूँजी)', 'Vyas Municipality (30% Seed Capital)', '२०७९–२०८३', 'स्थानीय तह लगानी', 'Municipal Co-investment', 28874556.66, 28874556.66, 30, 'निकासा सम्पन्न', 'Disbursed', 'नगरपालिकाको आन्तरिक स्रोतबाट ३०% योगदान', '30% equity contribution from Vyas Municipality internal revenue', 2],
    ['funding_source', 'नगर विकास कोष (TDF) ७०% ऋण', 'Town Development Fund (TDF) 70% Loan', '२०७९–२०८३', 'ऋण लगानी', 'Loan Financing', 64700000, 52000000, 70, 'सम्झौता र परिचालन', 'Active Disbursement', 'बिक्रीयोग्य घडेरी (Sales Plot) बाट भुक्तानी हुने गरी २०७९/०८/१४ मा सम्झौता', 'Agreement signed 2079/08/14 BS; repaid via Sales Plot proceeds', 3],
    ['grant', 'संघीय शहरी विकास कार्यालय (DUDBC) कास्की अनुदान', 'Federal DUDBC Kaski Grant (Park Tender)', '२०८३', 'संघीय सह-लगानी', 'Federal Grant', 30000000, 0, 0, 'टेन्डर प्रक्रियामा', 'Tender In Process', '२१-२-०-४ रोपनी (८.०५%) खुल्ला पार्क तथा हरित पूर्वाधार विकासका लागि', 'For green park & civic amenities across 21-2-0-4 Ropani open space', 4],
    ['sales_plot', 'बिक्रीयोग्य जग्गा (Sales Plot) लागत असुली', 'Sales Plots Cost Recovery Reserve', '२०८३', 'लागत असुली स्रोत', 'Cost Recovery', 64700000, 0, 4.75, 'आरक्षित (फिर्ता पछि बिक्री)', 'Reserved', '१२-७-२-३ रोपनी (६,३४७.३१ व.मि.) — TDF ऋण भुक्तानीका लागि आरक्षित', '6,347.31 sq.m. (12-7-2-3 Ropani) reserved to repay TDF loan', 5]
  ];
  for (const f of financialData) insertFinancial.run(...f);

  // 16. CONTRIBUTION RULES (योगदान नीति तालिका)
  const insertRule = db.prepare(`
    INSERT INTO contribution_rules (
      rule_name_ne, rule_name_en, road_width_m, plot_size_range_ne, plot_size_range_en,
      deduction_pct, description_ne, description_en, is_visible, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);

  const ruleData = [
    ['मुख्य पहुँच सडक (८ मिटर) श्रेणी', 'Main Access Road (8m) Tier', '8m', 'मध्यम तथा ठूला कित्ता (> ४०० व.मि.)', 'Medium & Large Plots (> 400 sq.m.)', 34.0, 'मुख्य ८ मिटर कालोपत्रे सडक, फुटपाथ तथा टिक ड्रेनको सुविधा पाउने कित्ताहरूका लागि लागू योगदान दर।', 'Applied to parcels receiving direct frontage along 8m blacktopped main access roads with covered tick drains.', 1],
    ['कलेक्टर सडक (७ मिटर) श्रेणी', 'Collector Road (7m) Tier', '7m', 'सबै मानक कित्ता', 'All Standard Plots', 32.0, 'दुवैतर्फ आरसीसी नाला कभर सहितको ७ मिटर कलेक्टर सडकसँग जोडिने कित्ताहरूको योगदान दर।', 'Standard contribution rate for parcels connected to 7m collector roads with RCC covered drains.', 2],
    ['भित्री आवासीय सडक (६ मिटर) श्रेणी', 'Internal Residential Road (6m) Tier', '6m', 'आवासीय घडेरी (३००–६०० व.मि.)', 'Residential Plots (300–600 sq.m.)', 30.0, 'भित्री आवासीय पहुँच सडक, खानेपानी तथा विद्युतीकरण सुविधा प्राप्त कित्ताहरूका लागि।', 'Contribution rate for plots served by 6m internal residential roads, HDPE water, and electrification.', 3],
    ['शाखा सडक (४ मिटर) / सानो कित्ता सहुलियत', 'Branch Road (4m) / Small Plot Relief', '4m', 'साना तथा सीमान्त कित्ता (< ३५६ व.मि.)', 'Small & Marginal Plots (< 356 sq.m.)', 26.0, 'साना जग्गाधनीहरूलाई विस्थापित हुनबाट जोगाउन न्यूनतम योगदान तथा सहुलियत नीति।', 'Reduced contribution policy protecting small landowners from displacement while guaranteeing utility access.', 4]
  ];
  for (const r of ruleData) insertRule.run(...r);

  // 17. CUSTOM SECTIONS & ENTRIES (Dynamic Dataset Example)
  const visitingColumns = [
    { key: 'municipality', label_ne: 'पालिकाको नाम', label_en: 'Municipality / Local Level', type: 'text' },
    { key: 'district', label_ne: 'जिल्ला / प्रदेश', label_en: 'District / Province', type: 'text' },
    { key: 'visit_purpose', label_ne: 'अवलोकनको उद्देश्य', label_en: 'Purpose of Visit', type: 'text' },
    { key: 'year_bs', label_ne: 'अवलोकन वर्ष (वि.सं.)', label_en: 'Visit Year (BS)', type: 'text' }
  ];
  const sectionRes = db.prepare(`
    INSERT INTO custom_sections (
      slug, title_ne, title_en, description_ne, description_en,
      target_page, display_style, columns_json, is_visible, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
  `).run(
    'visiting-municipalities',
    'अध्ययन अवलोकनका लागि आएका पालिकाहरू',
    'Municipal Delegations Studying Baireni Model',
    'बैरेनी जग्गा एकीकरण आयोजनाको सफलता अध्ययन गर्न स्थलगत अवलोकन भ्रमणमा आएका देशभरका स्थानीय तहहरूको सूची।',
    'Local governments across Nepal that conducted field observation visits to learn from and replicate the Baireni model.',
    'about',
    'table',
    JSON.stringify(visitingColumns)
  );
  const visitingSectionId = Number(sectionRes.lastInsertRowid);
  const insertCustomEntry = db.prepare(`
    INSERT INTO custom_entries (section_id, data_json, is_visible, sort_order)
    VALUES (?, ?, 1, ?)
  `);
  const visitingEntries = [
    { municipality_ne: 'भानु नगरपालिका', municipality_en: 'Bhanu Municipality', district_ne: 'तनहुँ, गण्डकी प्रदेश', district_en: 'Tanahun, Gandaki Province', visit_purpose_ne: 'जग्गा एकीकरण मोडल तथा उपभोक्ता सहमति अध्ययन', visit_purpose_en: 'Land pooling model & landowner consensus study', year_bs: '2080' },
    { municipality_ne: 'शुक्लागण्डकी नगरपालिका', municipality_en: 'Shuklagandaki Municipality', district_ne: 'तनहुँ, गण्डकी प्रदेश', district_en: 'Tanahun, Gandaki Province', visit_purpose_ne: 'पूर्वाधार डिजाइन तथा TDF ऋण मोडेल अवलोकन', visit_purpose_en: 'Infrastructure design & TDF loan model review', year_bs: '2080' },
    { municipality_ne: 'सुन्दरबजार नगरपालिका', municipality_en: 'Sundarbazar Municipality', district_ne: 'लमजुङ, गण्डकी प्रदेश', district_en: 'Lamjung, Gandaki Province', visit_purpose_ne: 'चक्लाबन्दी नक्सा र योगदान तालिका (Long Sheet)', visit_purpose_en: 'Cadastral re-plotting & Long Sheet review', year_bs: '2081' },
    { municipality_ne: 'कावासोती नगरपालिका', municipality_en: 'Kawasoti Municipality', district_ne: 'नवलपुर, गण्डकी प्रदेश', district_en: 'Nawalpur, Gandaki Province', visit_purpose_ne: 'सफल स्थानीय तह नेतृत्वको सिकाइ आदानप्रदान', visit_purpose_en: 'Peer learning on municipality-led execution', year_bs: '2081' },
    { municipality_ne: 'विरेन्द्रनगर नगरपालिका', municipality_en: 'Birendranagar Municipality', district_ne: 'सुर्खेत, कर्णाली प्रदेश', district_en: 'Surkhet, Karnali Province', visit_purpose_ne: 'समावेशी शहरी योजना तथा विवाद व्यवस्थापन अभ्यास', visit_purpose_en: 'Inclusive urban planning & dispute resolution', year_bs: '2081' }
  ];
  visitingEntries.forEach((entry, idx) => {
    insertCustomEntry.run(visitingSectionId, JSON.stringify(entry), idx + 1);
  });

  console.log(`Seed complete!
  - Users: 2 (admin@baireni.gov.np, citizen@baireni.gov.np)
  - Site settings: ${settingsData.length}
  - Core stats: ${statsData.length}
  - Land use rows: ${landUseData.length}
  - Infrastructure items: ${infraData.length}
  - Workflow steps: ${workflowData.length}
  - Progress items: ${summaryItems.length + indicatorItems.length + specItems.length + contractItems.length + milestoneItems.length}
  - Committees: 6 (members: ${c1Members.length + c2Members.length + c3Members.length + c4Members.length + c5Members.length + c6Members.length})
  - Notices: ${noticesData.length}
  - Documents: ${docsData.length}
  - Gallery photos: ${manifestFiles.length}
  - Grievances: 2
  - Project profile: 1
  - Land parcels: ${parcelSeeds.length}
  - Financial records: ${financialData.length}
  - Contribution rules: ${ruleData.length}
  - Custom sections: 1 (entries: ${visitingEntries.length})`);
}

if (require.main === module) {
  try {
    seed();
  } finally {
    closeDb();
  }
}

module.exports = { seed };
