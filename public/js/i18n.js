/* ============================================================================
   Baireni Land Pooling Project - Bilingual Internationalization (Nepali / English)
   Exposes window.I18N for all public, citizen portal, and admin pages.
   ============================================================================ */

(function () {
    const STORAGE_KEY = 'baireni_lang';
    const NE_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
    const EN_MAP = { '०': '0', '१': '1', '२': '2', '३': '3', '४': '4', '५': '5', '६': '6', '७': '7', '८': '8', '९': '9' };

    const DICT = {
        ne: {
            // Header & Branding
            'gov.line1': 'नेपाल सरकार | गण्डकी प्रदेश | व्यास नगरपालिका (दमौली, तनहुँ)',
            'gov.siteTitle': 'बैरेनी जग्गा एकीकरण आयोजना',
            'gov.siteSubtitle': 'Baireni Land Pooling Project (Phase - I) | व्यास-१०, तनहुँ',
            'gov.addressShort': 'बैरेनी, व्यास नगरपालिका-१०, तनहुँ, गण्डकी प्रदेश',
            'gov.phoneShort': '०६५-५६०१६६, ५६०६३२',
            'gov.emailShort': 'info@vyasmun.gov.np',
            'gov.tickerBadge': 'आधिकारिक सूचना',
            'gov.defaultTicker': '★ बैरेनी जग्गा एकीकरण आयोजना हाल निर्माणाधीन अवस्थामा रहेको र पूर्वाधार निर्माण कार्य तीव्र रूपमा जारी छ। ★ नापी तथा मालपोत कार्यालयबाट स्रेस्ता मिलान गरी जग्गा फिर्ता तथा लालपुर्जा वितरणको प्रक्रिया तयारी अवस्थामा रहेको छ। ★ काठमाडौँ उपत्यका बाहिर स्थानीय तहद्वारा आफ्नै स्वामित्वमा सञ्चालित गण्डकी प्रदेशकै पहिलो नमुना आयोजना।',

            // Auth & Top Bar
            'auth.login': 'लगइन / दर्ता',
            'auth.portal': 'मेरो पोर्टल',
            'auth.admin': 'एडमिन ड्यासबोर्ड',
            'auth.logout': 'लगआउट',
            'auth.loginRequired': 'यो सुविधा प्रयोग गर्न कृपया पहिले लगइन गर्नुहोस्।',
            'auth.designationLabel': 'पहिचान / भूमिका',
            'auth.cat.landowner': 'जग्गाधनी',
            'auth.cat.janapratinidhi': 'जनप्रतिनिधि',
            'auth.cat.sthaniya': 'स्थानीय बासिन्दा',
            'auth.cat.technical': 'प्राविधिक',
            'auth.cat.other': 'अन्य',
            'auth.landSectionTitle': 'जग्गा स्वामित्व विवरण (ऐच्छिक)',
            'auth.landSectionHint': 'जग्गाधनी हुनुहुन्छ भने आफ्नो जग्गाको विवरण राख्न सक्नुहुन्छ (अनिवार्य छैन)।',
            'auth.landKitta': 'कित्ता नं.',
            'auth.landKittaPh': 'उदा. ३४७ वा १२-क',
            'auth.landArea': 'जग्गाको क्षेत्रफल',
            'auth.landAreaPh': 'उदा. ०-४-२-० (रोपनी-आना-पैसा-दाम)',
            'auth.landWardTole': 'वडा / टोल',
            'auth.landWardTolePh': 'उदा. व्यास-१०, बैरेनी',
            'auth.lalpurjaNo': 'लालपुर्जा नं.',
            'auth.lalpurjaNoPh': 'ऐच्छिक',
            'auth.landNotes': 'थप जग्गा विवरण',
            'auth.landNotesPh': 'चारकिल्ला वा अन्य जानकारी (ऐच्छिक)',
            'form.namePlaceholder': 'आफ्नो पूरा नाम लेख्नुहोस्',

            // Navigation
            'nav.home': 'गृहपृष्ठ',
            'nav.about': 'आयोजना बारे',
            'nav.progress': 'कार्य प्रगति',
            'nav.map': 'नक्सा तथा भू-उपयोग',
            'nav.news': 'सूचना तथा समाचार',
            'nav.documents': 'दस्तावेज तथा कानुन',
            'nav.gallery': 'फोटो ग्यालरी',
            'nav.contact': 'सम्पर्क तथा सुझाव',
            'nav.menu': 'मेनु',

            // Footer
            'footer.aboutDesc': 'व्यास नगरपालिका, नगर कार्यपालिकाको कार्यालय, दमौली, तनहुँ अन्तर्गत सञ्चालित दिगो, सुरक्षित र व्यवस्थित शहरी विकासको नमुना परियोजना।',
            'footer.quickLinks': 'द्रुत लिङ्कहरू',
            'footer.agencies': 'सम्बन्धित निकायहरू',
            'footer.contactTitle': 'सम्पर्क विवरण',
            'footer.piuOffice': 'आयोजना कार्यान्वयन इकाई (PIU) को कार्यालय',
            'footer.vyasMun': 'व्यास नगरपालिका',
            'footer.moud': 'शहरी विकास मन्त्रालय',
            'footer.tdf': 'नगर विकास कोष (TDF)',
            'footer.nset': 'NSET नेपाल',
            'footer.copyright': '© २०८३ बैरेनी जग्गा एकीकरण आयोजना | व्यास नगरपालिका, तनहुँ | सर्वाधिकार सुरक्षित',
            'footer.credit': 'नेपाल सरकार, शहरी विकास मन्त्रालयबाट स्वीकृत तथा नगर विकास कोषको ऋण सहयोगमा सञ्चालित',

            // Home Page
            'home.heroBadge': 'गण्डकी प्रदेशकै पहिलो स्थानीय तह स्तरीय आयोजना',
            'home.heroTitle': 'दिगो, सुरक्षित, समावेशी र व्यवस्थित शहरी विकासतर्फ व्यास नगरपालिकाको प्रयोग',
            'home.heroDesc': 'व्यास नगरपालिका–१०, बैरेनी — दमौली भोर्लेटार चोकबाट व्यास मार्गमा करिब ४ कि.मी.को दुरीमा अवस्थित।',
            'home.btnDetails': 'आयोजनाको पूर्ण विवरण',
            'home.btnSatellite': 'गुगल स्याटेलाइट नक्सा',
            'home.btnLocation': 'प्रत्यक्ष लोकेसन',
            'home.mitBadge': 'अन्तर्राष्ट्रिय प्राज्ञिक अनुसन्धान',
            'home.mitTitle': 'Massachusetts Institute of Technology (MIT) द्वारा बैरेनीमा विशेष शोध',
            'home.mitDesc': 'नेपाल इन्स्टिच्युट अफ अर्बन एण्ड रिजनल स्टडिज (NIURS) सँगको सहकार्यमा अमेरिकाको विश्वविख्यात विश्वविद्यालय MIT का शहरी योजनाका स्नातकोत्तर शोधकर्ता मिलन चुटानी (Mr. Milan Chuttani) ले MISTI दक्षिण एशिया कार्यक्रम अन्तर्गत बैरेनी जग्गा एकीकरण आयोजनाको स्थलगत अध्ययन गरी विशेष अनुसन्धान शोध तयार गर्नुभएको छ।',
            'home.mitDownload': 'MIT Final Report डाउनलोड गर्नुहोस् (PDF)',
            'home.mitView': 'प्रत्यक्ष हेर्नुहोस्',
            'home.aboutTag': 'पृष्ठभूमि तथा परिचय',
            'home.aboutHeading': 'बैरेनी जग्गा एकीकरण आयोजना के हो?',
            'home.aboutLead': 'तनहुँको सदरमुकाम दमौलीस्थित भोर्लेटार चोकबाट उत्तरतर्फ करिब ४ कि.मी. व्यास मार्गमा अवस्थित व्यास नगरपालिका वडा नं. १०, बैरेनीमा योजनाबद्ध र दिगो शहरीकरणका लागि अघि बढाइएको एक ऐतिहासिक पहलकदमी हो।',
            'home.aboutP2': 'वि.सं. २०२५ को साइट एण्ड सर्भिसेस (Site and Services) र २०७६ को रानीगाउँ आयोजनाको सिकाइलाई आत्मसात् गर्दै व्यास नगरपालिकाले नगर विकास ऐन, २०४५ ले दिएको अधिकार प्रयोग गरी आफ्नै नेतृत्वमा वडा नं. १० बैरेनी क्षेत्रमा प्रथम चरणमा २६२-९-१-० रोपनी (१,३३,५८२.२१ व.मि.) क्षेत्रफलमा जग्गा एकीकरण (Land Pooling) आयोजना अघि बढाएको हो।',
            'home.aboutP3': 'यो आयोजना सार्वजनिक–निजी साझेदारी (PPP) र स्व–वित्तीय विकास मोडेल (Self-Financing Development Model) को उत्कृष्ट उदाहरण हो, जहाँ जग्गाधनीहरूले समानुपातिक जग्गा योगदान गर्दछन्, व्यास नगरपालिकाले ३०% बिँज पूँजी र नगर विकास कोष (TDF) ले ७०% ऋण सहयोग प्रदान गरेको छ।',
            'home.gazetteLabel': 'राजपत्र स्वीकृति',
            'home.gazetteDate': '२०७८ फागुन ०२',
            'home.costLabel': 'कुल आयोजना लागत',
            'home.costValue': 'रु. ९,६२,४८,५२२.२१',
            'home.roadCaption': 'बैरेनी जग्गा एकीकरण क्षेत्रमा निर्माणाधीन सडक पूर्वाधार, नाला कभर तथा बिजुली पोल विस्तार',
            'home.btnReadMore': 'विस्तृत विवरण पढ्नुहोस्',
            'home.btnViewProgress': 'निर्माण प्रगति हेर्नुहोस्',
            'home.landUseTag': 'भू-उपयोग योजना',
            'home.landUseHeading': 'आयोजनाको प्रस्तावित भू-उपयोग बाँडफाँड',
            'home.landUseSub': 'नेपाल सरकारबाट स्वीकृत आयोजनाको कुल २६२ रोपनी ९ आना ० पैसा ४ दाम (१,३३,५८२.२१ व.मि.) क्षेत्रफलको वैज्ञानिक भू-उपयोग वर्गीकरण',
            'home.btnSatelliteBoundaries': 'स्याटेलाइट नक्सा तथा चारकिल्ला हेर्नुहोस्',
            'home.btnOpenGmap': 'प्रत्यक्ष गुगल म्यापमा खोल्नुहोस्',
            'home.infraTag': 'भौतिक पूर्वाधार',
            'home.infraHeading': 'आयोजनाका मुख्य भौतिक संरचनाहरू',
            'home.infraSub': '२६२-९-१-० रोपनी क्षेत्रमा योजनाबद्ध, आधुनिक र सुरक्षित बस्ती विकासका लागि सञ्चालित प्रमुख पूर्वाधार कार्यहरू',
            'home.workflowTag': 'कार्यविधि तथा प्रक्रिया',
            'home.workflowHeading': 'जग्गा एकीकरण आयोजनाको १४-चरणको प्रक्रिया',
            'home.workflowSub': 'अवधारणा देखि हस्तान्तरण सम्म नेपाल सरकार तथा व्यास नगरपालिकाले अवलम्बन गरेको वैज्ञानिक प्रक्रिया',
            'home.newsTag': 'पछिल्ला सूचना तथा समाचार',
            'home.newsHeading': 'आधिकारिक सूचना तथा अद्यावधिकहरू',
            'home.btnAllNews': 'सबै सूचना तथा समाचार हेर्नुहोस्',
            'home.ctaTitle': 'तपाईंको कित्ता, लालपुर्जा वा सुझाव सम्बन्धी जिज्ञासा छ?',
            'home.ctaDesc': 'अनलाइन नागरिक पोर्टल वा गुनासो दर्ता फाराम मार्फत प्रत्यक्ष सम्पर्क गरी टिकट नं. बाट अवस्था ट्र्याक गर्नुहोस्।',
            'home.ctaBtn': 'गुनासो / सुझाव दर्ता गर्नुहोस्',

            // About & Org Chart
            'about.heroTitle': 'आयोजना बारे विस्तृत विवरण',
            'about.darpanDownload': 'व्यास नगर दर्पण आधिकारिक प्रतिवेदन डाउनलोड (PDF)',
            'about.darpanView': 'प्रत्यक्ष हेर्नुहोस्',
            'about.bgP1': 'तनहुँ जिल्लाको सदरमुकाम दमौली बजार सेती र मादी नदीको पावन संगमतट तथा महर्षि वेदव्यास र पराशरको तपोभूमिका रूपमा परिचित छ। व्यास नगरपालिकाको वडा नं. १० स्थित बैरेनी क्षेत्र दमौली बजारको भोर्लेटार चोकबाट उत्तरतर्फ करिब ४ कि.मी. टाढा व्यास मार्गमा (मादी नदीको माथिल्लो डिल नजिक) अवस्थित छ।',
            'about.bgP2': 'वि.सं. २०२५ सालको Site and Services कार्यक्रम र २०७६ सालको रानीगाउँ सम्भाव्यता अध्ययनका सिकाइलाई आत्मसात् गर्दै व्यास नगरपालिकाले नगर विकास ऐन, २०४५ ले दिएको अधिकार प्रयोग गरी आफ्नै पूर्ण स्वामित्व र एकल नेतृत्वमा २०७७ सालमा आयोजना व्यवस्थापन उप-समिति र आयोजना कार्यान्वयन इकाई (PIU) गठन गरी प्रथम चरणमा २६२-९-१-० रोपनी (१,३३,५८२.२१ व.मि.) क्षेत्रफलमा जग्गा एकीकरण (Land Pooling) आयोजना सुरु गरेको हो।',
            'about.firstModelTitle': 'काठमाडौँ उपत्यका बाहिर पहिलो नमुना:',
            'about.firstModelDesc': 'बैरेनी जग्गा एकीकरण आयोजना काठमाडौँ उपत्यका बाहिर स्थानीय तहले आफ्नै पूर्ण स्वामित्व, एकल नेतृत्व र संस्थागत इकाईमार्फत सञ्चालन गरेको गण्डकी प्रदेशकै पहिलो सफल नमुना आयोजना हो।',
            'about.profileTitle': 'आयोजनाको आधिकारिक चिनारी',
            'about.profNameLabel': 'आयोजना नाम',
            'about.profNameVal': 'बैरेनी जग्गा एकीकरण आयोजना (प्रथम चरण)',
            'about.profLocLabel': 'स्थल',
            'about.profLocVal': 'बैरेनी, व्यास-१०, तनहुँ (व्यास मार्ग ४ कि.मी.)',
            'about.profAreaLabel': 'कुल क्षेत्रफल',
            'about.profAreaVal': '२६२-९-१-० रोपनी (१,३३,५८२.२१ व.मि.)',
            'about.profBenLabel': 'कित्ता / लाभग्राही',
            'about.profBenVal': '३४७ साबिक कित्ता / २३१ प्रत्यक्ष लाभग्राही परिवार',
            'about.profCostLabel': 'कुल लागत',
            'about.profCostVal': 'रु. ९,६२,४८,५२२.२१ (रु. ९.६२ करोड)',
            'about.profGazLabel': 'राजपत्र स्वीकृति',
            'about.profGazVal': '२०७८ फागुन ०२ (नेपाल राजपत्र)',
            'about.profFinLabel': 'वित्तीय स्रोत',
            'about.profFinVal': 'व्यास न.पा. (३०%), TDF ऋण (७०%)',
            'about.profTechLabel': 'प्राविधिक सहयोग',
            'about.profTechVal': 'NSET नेपाल तथा देको-मिवा-ईतापाके भक्तपुर',
            'about.analysisTag': 'विश्लेषण तथा भावी योजना',
            'about.analysisHeading': 'सबल पक्ष, चुनौती तथा आगामी बृहत् आयोजनाहरू',
            'about.strengthsTitle': 'सबल पक्षहरू',
            'about.str1': 'स्थानीय सरकारको नेतृत्व: काठमाडौँ उपत्यका बाहिर नगरपालिकाको पूर्ण स्वामित्वमा सञ्चालित पहिलो नमुना।',
            'about.str2': 'समावेशिता: आदिवासी दरै, बोटे तथा महिलाको अर्थपूर्ण प्रतिनिधित्व र स्वायत्त उपभोक्ता समिति।',
            'about.str3': 'लचिलो सामाजिक नीति: जग्गा रोक्का अवधिमा पनि आपतकालीन अवस्थामा बिक्री/हक हस्तान्तरण सुविधा।',
            'about.futureTitle': 'आगामी बृहत् आयोजनाहरू',
            'about.fut1': 'बृहत बैरेनी आयोजना (दोस्रो चरण): वडा नं. १० मा १,५३६ रोपनी क्षेत्रफलमा DUDBC मार्फत DPR तयारी जारी।',
            'about.fut2': 'मानहुँकोट पर्यटकीय ग्राम: वडा नं. ५ मानहुँकोटमा करिब ७०० रोपनीमा पर्यटकीय ग्राम जग्गा एकीकरण तयारी।',
            'about.orgTag': 'संस्थागत ढाँचा',
            'about.orgHeading': 'आयोजनाको संगठनात्मक संरचना तथा पदाधिकारीहरू',
            'about.orgSub': 'नगर विकास ऐन २०४५ बमोजिम गठित बहु-तह संरचना (समितिमा क्लिक गरी पदाधिकारी तालिका हेर्नुहोस्)',
            'org.chartTitle': 'आयोजनाको संगठनात्मक संरचना',
            'org.chartHint': 'कुनै पनि समिति वा एकाइमा क्लिक गरी तलको विस्तृत सदस्य तालिका हेर्नुहोस्',
            'org.municipalExec': 'नगर कार्यपालिकाको कार्यालय, व्यास नगरपालिका',
            'org.municipalExecSub': 'सर्वोच्च स्थानीय सरकार निकाय',
            'org.tdc': 'नगर विकास समिति',
            'org.tdcSub': 'नीतिगत स्वीकृति तथा बजेट',
            'org.pmsc': 'आयोजना व्यवस्थापन उपसमिति',
            'org.pmscSub': 'समग्र आयोजना व्यवस्थापन',
            'org.agenciesTitle': 'समग्र आयोजना व्यवस्थापन (समन्वयकारी निकायहरू)',
            'org.agency1': 'जिल्ला प्रशासन कार्यालय, तनहुँ',
            'org.agency2': 'भूमि प्रशासन, नापी कार्यालय, तनहुँ',
            'org.agency3': 'संघीय शहरी विकास तथा भवन निर्माण कार्यालय, पोखरा, कास्की',
            'org.agency4': 'सडक डिभिजन, खानेपानी तथा सरसफाइ डिभिजन कार्यालय, तनहुँ',
            'org.agency5': 'नेपाल विद्युत प्राधिकरण तनहुँ वितरण केन्द्र, तनहुँ',
            'org.usersComm': 'उपभोक्ता समिति',
            'org.subCommTitle': 'सहायक उपसमितिहरू:',
            'org.monitoringSub': 'अनुगमन उप-समिति',
            'org.disputeSub': 'विवाद व्यवस्थापन उप-समिति',
            'org.piu': 'आयोजना कार्यान्वयन इकाई (PIU)',
            'org.piuSub': 'दैनिक फिल्ड कार्यान्वयन तथा प्राविधिक समन्वय',
            'org.nsetLabel': 'प्राविधिक सहयोग र सुझाव',
            'org.nsetName': 'भूकम्प प्रविधि राष्ट्रिय समाज नेपाल (NSET)',
            'org.piuUsersLink': 'उपभोक्ता समिति र PIU बीच प्रत्यक्ष फिल्ड समन्वय',
            'org.chief': 'आयोजना प्रमुख',
            'org.staff1': 'इन्जिनियर',
            'org.staff2': 'आर्किटेक्ट',
            'org.staff3': 'सब इन्जिनियर -१',
            'org.staff4': 'सब इन्जिनियर -२',
            'org.staff5': 'सर्वेक्षक / अमिन',
            'org.staff6': 'सामाजिक परिचालक',
            'org.staff7': 'कार्यालय सहयोगी',
            'org.legendGov': 'नीतिगत तथा व्यवस्थापन तह',
            'org.legendCoord': 'समन्वयकारी र उपभोक्ता निकाय',
            'org.legendPiu': 'आयोजना कार्यान्वयन इकाई (PIU)',
            'org.legendTech': 'PIU प्राविधिक तथा प्रशासनिक टोली',

            // Progress Page
            'progress.heroTitle': 'आयोजनाको प्रतिफल, पूर्वाधार विवरण तथा कार्य प्रगति',
            'progress.specsHeading': 'आयोजनाका मुख्य पूर्वाधार / भौतिक संरचनाको विवरण',
            'progress.contractsHeading': 'निर्माण व्यवसायी सम्झौता तथा खरिद विवरण',
            'progress.timelineHeading': 'आयोजनाका महत्त्वपूर्ण मितिहरू र उपलब्धिहरू',

            // Map Page
            'map.heroTitle': 'स्वीकृत नक्सा तथा भू-उपयोग योजना',
            'map.tabGoogle': 'गुगल स्याटेलाइट नक्सा',
            'map.tabMasterplan': 'स्वीकृत मास्टरप्लान नक्सा',
            'map.tabRoads': 'सडक सञ्जाल तथा पूर्वाधार',
            'map.tableHeading': 'आयोजनाको स्वीकृत भू-उपयोग वर्गीकरण तालिका',
            'map.boundariesHeading': 'चार किल्ला सीमांकन',
            'map.roadsHeading': 'सडक वर्गीकरण तथा लम्बाइ',

            // News & Documents & Gallery
            'news.heroTitle': 'आधिकारिक सूचना, निर्णय तथा समाचार',
            'news.catNotice': 'सूचना',
            'news.catDecision': 'निर्णय',
            'news.catProcurement': 'खरिद',
            'news.catNews': 'समाचार',
            'news.like': 'मन पराउनुहोस्',
            'news.liked': 'मन पराइयो',
            'news.comments': 'टिप्पणी',
            'news.share': 'सेयर',
            'news.copied': 'लिङ्क कपी भयो!',
            'news.reply': 'जवाफ दिनुहोस्',
            'news.cancel': 'रद्द गर्नुहोस्',
            'news.writeComment': 'आफ्नो टिप्पणी वा जिज्ञासा लेख्नुहोस्...',
            'news.writeReply': 'जवाफ लेख्नुहोस्...',
            'news.postComment': 'टिप्पणी पोस्ट गर्नुहोस्',
            'news.postReply': 'जवाफ पठाउनुहोस्',
            'news.noComments': 'अहिलेसम्म कुनै टिप्पणी छैन। पहिलो टिप्पणी लेख्नुहोस्!',
            'news.delete': 'हटाउनुहोस्',
            'news.deleteConfirm': 'के तपाईं यो टिप्पणी हटाउन निश्चित हुनुहुन्छ?',
            'news.deleted': 'टिप्पणी हटाइयो।',
            'news.commentPosted': 'टिप्पणी सफलतापूर्वक पोस्ट भयो।',
            'news.replyPosted': 'जवाफ सफलतापूर्वक पोस्ट भयो।',
            'news.guestName': 'तपाईंको नाम',
            'news.guestCategoryOptional': 'पहिचान (ऐच्छिक)',
            'news.postingAs': 'पोस्ट गर्दै:',
            'news.discussionTitle': 'छलफल तथा टिप्पणीहरू',
            'news.shareVia': 'सेयर गर्नुहोस्',
            'news.copyLink': 'लिङ्क कपी गर्नुहोस्',
            'news.shareWhatsapp': 'ह्वाट्सएप',
            'news.shareFacebook': 'फेसबुक',
            'news.shareTwitter': 'एक्स / ट्विटर',
            'news.shareNative': 'अन्य विकल्प',
            'news.nameRequired': 'कृपया आफ्नो नाम (कम्तीमा २ अक्षर) लेख्नुहोस्।',
            'news.commentRequired': 'कृपया टिप्पणी लेख्नुहोस्।',
            'news.loadingComments': 'टिप्पणीहरू लोड हुँदैछन्...',
            'news.justNow': 'भर्खरै',
            'news.minutesAgo': 'मिनेट अघि',
            'news.hoursAgo': 'घण्टा अघि',
            'news.daysAgo': 'दिन अघि',
            'docs.heroTitle': 'आधिकारिक दस्तावेज, ऐन तथा नीतिगत व्यवस्था',
            'gallery.heroTitle': 'फोटो ग्यालरी',
            'gallery.catInfra': 'पूर्वाधार',
            'gallery.catSite': 'आयोजना स्थल',
            'gallery.catCommunity': 'समुदाय',
            'gallery.catMaps': 'नक्सा',
            'common.all': 'सबै',
            'common.search': 'खोज्नुहोस्...',
            'common.readMore': 'विस्तृत पढ्नुहोस्',
            'common.download': 'डाउनलोड',
            'common.view': 'हेर्नुहोस्',
            'common.bookmark': 'सुरक्षित गर्नुहोस्',
            'common.bookmarked': 'सुरक्षित छ',
            'common.loading': 'विवरण लोड हुँदैछ...',
            'common.noData': 'कुनै विवरण फेला परेन।',
            'common.close': 'बन्द गर्नुहोस्',
            'common.sn': 'क्र.सं.',
            'common.role': 'पद / भूमिका',
            'common.nameOrg': 'नाम / निकाय',
            'common.contact': 'सम्पर्क',
            'common.responsibility': 'जिम्मेवारी',
            'step.completed': 'सम्पन्न',
            'step.active': 'हाल कार्यान्वयनमा',
            'step.upcoming': 'आगामी चरण',

            // Contact & Grievance
            'contact.heroTitle': 'सम्पर्क तथा नागरिक सुझाव / गुनासो',
            'contact.officesHeading': 'हाम्रो कार्यालयहरू',
            'contact.officialsHeading': 'प्रमुख सम्पर्क अधिकारीहरू',
            'contact.formTag': 'नागरिक गुनासो तथा सुझाव',
            'contact.formHeading': 'अनलाइन गुनासो तथा सुझाव दर्ता फाराम',
            'contact.formSub': 'तपाईंको गुनासो वा सुझाव दर्ता गरेपछि तुरुन्तै टिकट नं. प्राप्त हुनेछ, जसबाट अवस्था ट्र्याक गर्न सकिन्छ।',
            'contact.fullName': 'पुरा नाम *',
            'contact.phone': 'सम्पर्क फोन / मोबाइल *',
            'contact.email': 'इमेल ठेगाना',
            'contact.ward': 'वडा नं.',
            'contact.kitta': 'साविक / नयाँ कित्ता नं.',
            'contact.category': 'गुनासो / विषयको वर्ग *',
            'contact.subject': 'विषय शीर्षक *',
            'contact.message': 'विस्तृत विवरण / सन्देश *',
            'contact.submitBtn': 'गुनासो / सुझाव दर्ता गर्नुहोस्',
            'contact.trackerTag': 'गुनासो ट्र्याकर',
            'contact.trackerHeading': 'टिकट नं. बाट गुनासोको अवस्था हेर्नुहोस्',
            'contact.trackerPlaceholder': 'उदा. BLP-2083-0001',
            'contact.trackerBtn': 'अवस्था खोज्नुहोस्',
            'contact.adminReply': 'आयोजना कार्यालयको आधिकारिक जवाफ:',
            'contact.noReplyYet': 'कार्यालयबाट जवाफ प्रक्रियामा छ।',
            'status.pending': 'विचाराधीन',
            'status.in_progress': 'प्रक्रियामा',
            'status.resolved': 'समाधान भयो',
            'status.rejected': 'अस्वीकृत'
        },
        en: {
            // Header & Branding
            'gov.line1': 'Government of Nepal | Gandaki Province | Vyas Municipality (Damauli, Tanahun)',
            'gov.siteTitle': 'Baireni Land Pooling Project',
            'gov.siteSubtitle': 'बैरेनी जग्गा एकीकरण आयोजना (Phase - I) | Vyas Ward-10, Tanahun',
            'gov.addressShort': 'Baireni, Vyas Municipality-10, Tanahun, Gandaki Province',
            'gov.phoneShort': '065-560166, 560632',
            'gov.emailShort': 'info@vyasmun.gov.np',
            'gov.tickerBadge': 'OFFICIAL NOTICE',
            'gov.defaultTicker': '★ Baireni Land Pooling Project infrastructure construction is actively underway. ★ Cadastral record reconciliation with Survey & Land Revenue Offices is in progress for developed plot handover & Lalpurja issuance. ★ First locally-led model Land Pooling Project outside Kathmandu Valley in Gandaki Province.',

            // Auth & Top Bar
            'auth.login': 'Login / Register',
            'auth.portal': 'My Portal',
            'auth.admin': 'Admin Dashboard',
            'auth.logout': 'Logout',
            'auth.loginRequired': 'Please sign in first to use this feature.',
            'auth.designationLabel': 'Role / Designation',
            'auth.cat.landowner': 'Landowner',
            'auth.cat.janapratinidhi': 'Elected Representative',
            'auth.cat.sthaniya': 'Local Resident',
            'auth.cat.technical': 'Technical Personnel',
            'auth.cat.other': 'Other',
            'auth.landSectionTitle': 'Land Ownership Details (Optional)',
            'auth.landSectionHint': 'If you are a landowner, you may provide your land details (optional for now).',
            'auth.landKitta': 'Parcel (Kitta) No.',
            'auth.landKittaPh': 'e.g. 347 or 12-A',
            'auth.landArea': 'Land Area',
            'auth.landAreaPh': 'e.g. 0-4-2-0 (Ropani-Aana-Paisa-Dam)',
            'auth.landWardTole': 'Ward / Tole',
            'auth.landWardTolePh': 'e.g. Vyas-10, Baireni',
            'auth.lalpurjaNo': 'Land Ownership Cert. (Lalpurja) No.',
            'auth.lalpurjaNoPh': 'Optional',
            'auth.landNotes': 'Additional Land Details',
            'auth.landNotesPh': 'Boundaries or other notes (optional)',
            'form.namePlaceholder': 'Enter your full name',

            // Navigation
            'nav.home': 'Home',
            'nav.about': 'About Project',
            'nav.progress': 'Progress',
            'nav.map': 'Map & Land Use',
            'nav.news': 'Notices & News',
            'nav.documents': 'Documents & Laws',
            'nav.gallery': 'Photo Gallery',
            'nav.contact': 'Contact & Grievances',
            'nav.menu': 'Menu',

            // Footer
            'footer.aboutDesc': 'A flagship sustainable, resilient, and planned urban development initiative operated under the Office of Municipal Executive, Vyas Municipality, Damauli, Tanahun.',
            'footer.quickLinks': 'Quick Links',
            'footer.agencies': 'Partner Agencies',
            'footer.contactTitle': 'Contact Details',
            'footer.piuOffice': 'Project Implementation Unit (PIU) Office',
            'footer.vyasMun': 'Vyas Municipality',
            'footer.moud': 'Ministry of Urban Development',
            'footer.tdf': 'Town Development Fund (TDF)',
            'footer.nset': 'NSET Nepal',
            'footer.copyright': '© 2083 BS Baireni Land Pooling Project | Vyas Municipality, Tanahun | All Rights Reserved',
            'footer.credit': 'Approved by Ministry of Urban Development, Government of Nepal & Financed with Town Development Fund (TDF)',

            // Home Page
            'home.heroBadge': 'First Municipality-Led Land Pooling Project in Gandaki Province',
            'home.heroTitle': 'Vyas Municipality’s Initiative Toward Sustainable, Safe & Planned Urban Development',
            'home.heroDesc': 'Baireni, Vyas Municipality–10, Tanahun — approx. 4 km north of Damauli (Bhorletar Chowk) along Vyas Marg.',
            'home.btnDetails': 'Full Project Overview',
            'home.btnSatellite': 'Google Satellite Map',
            'home.btnLocation': 'Live GPS Location',
            'home.mitBadge': 'International Academic Research',
            'home.mitTitle': 'Special Field Research on Baireni by Massachusetts Institute of Technology (MIT)',
            'home.mitDesc': 'In collaboration with the Nepal Institute of Urban and Regional Studies (NIURS), MIT urban planning graduate researcher Mr. Milan Chuttani conducted field research under the MISTI South Asia Program examining Baireni’s inclusive, non-displacing land pooling model.',
            'home.mitDownload': 'Download MIT Final Report (PDF)',
            'home.mitView': 'View Online',
            'home.aboutTag': 'Background & Overview',
            'home.aboutHeading': 'What is the Baireni Land Pooling Project?',
            'home.aboutLead': 'A landmark planned urbanization initiative spearheaded by Vyas Municipality in Ward No. 10, Baireni, located approximately 4 km north of Bhorletar Chowk, Damauli along Vyas Marga.',
            'home.aboutP2': 'Building on lessons from the 2025 BS Site & Services program and the 2076 BS Ranigaun study, Vyas Municipality exercised the legal authority granted under the Town Development Act, 2045 BS to initiate Phase-I of the Baireni Land Pooling Project across 262-9-1-0 Ropani (133,582.21 sq.m.) under full local ownership.',
            'home.aboutP3': 'This project is an exemplary Public-Private Partnership (PPP) and Self-Financing Development Model, where landowners contribute proportional land shares while Vyas Municipality provides 30% seed capital and the Town Development Fund (TDF) provides 70% loan financing.',
            'home.gazetteLabel': 'Nepal Gazette Approval',
            'home.gazetteDate': '2078 Falgun 02 BS',
            'home.costLabel': 'Total Project Cost',
            'home.costValue': 'NPR 96,248,522.21',
            'home.roadCaption': 'Ongoing road network, covered RCC tick-drainage, and utility corridor construction at Baireni',
            'home.btnReadMore': 'Read Full Details',
            'home.btnViewProgress': 'View Construction Progress',
            'home.landUseTag': 'Land Use Plan',
            'home.landUseHeading': 'Approved Land Use Allocation Breakdown',
            'home.landUseSub': 'Scientific land use distribution across the government-approved 262-9-0-4 Ropani (133,582.21 sq.m.) project area',
            'home.btnSatelliteBoundaries': 'View Satellite Map & Boundaries',
            'home.btnOpenGmap': 'Open in Google Maps',
            'home.infraTag': 'Physical Infrastructure',
            'home.infraHeading': 'Key Urban Infrastructure Components',
            'home.infraSub': 'Core urban services and modern infrastructure under development across the 262-9-1-0 Ropani planned settlement',
            'home.workflowTag': 'Process & Methodology',
            'home.workflowHeading': '14-Step Land Pooling Implementation Workflow',
            'home.workflowSub': 'The structured, legal, and participatory 14-stage workflow followed from project conception to Lalpurja handover',
            'home.newsTag': 'Latest Updates',
            'home.newsHeading': 'Official Notices & Announcements',
            'home.btnAllNews': 'View All Notices & News',
            'home.ctaTitle': 'Have a Question About Your Plot, Lalpurja, or Suggestions?',
            'home.ctaDesc': 'Submit your grievance or inquiry online and track official PIU responses anytime using your Ticket Number.',
            'home.ctaBtn': 'Submit Grievance / Feedback',

            // About & Org Chart
            'about.heroTitle': 'About the Project',
            'about.darpanDownload': 'Download Vyas Nagar Darpan Official Paper (PDF)',
            'about.darpanView': 'View PDF Online',
            'about.bgP1': 'Damauli Bazaar, the headquarters of Tanahun district, is renowned as the sacred confluence of the Seti and Madi rivers and the spiritual land of Sage Vedavyas and Parashar. Baireni in Vyas Municipality Ward No. 10 lies approx. 4 km north of Bhorletar Chowk, Damauli along Vyas Marg (near the upper bank of the Madi River).',
            'about.bgP2': 'Building on lessons from the 2025 BS Site and Services program and the 2076 BS Ranigaun feasibility study, Vyas Municipality exercised the legal authority granted under the Town Development Act, 2045 BS to form the Project Management Sub-Committee and Project Implementation Unit (PIU) in 2077 BS under its sole ownership, launching Phase-I of the Baireni Land Pooling Project across 262-9-1-0 Ropani (133,582.21 sq.m.).',
            'about.firstModelTitle': 'First Model Outside Kathmandu Valley:',
            'about.firstModelDesc': 'Baireni Land Pooling Project is the first successful model project in Gandaki Province and outside Kathmandu Valley operated by a local government under its own full ownership, sole leadership, and dedicated institutional unit.',
            'about.profileTitle': 'Official Project Profile',
            'about.profNameLabel': 'Project Name',
            'about.profNameVal': 'Baireni Land Pooling Project (Phase I)',
            'about.profLocLabel': 'Location',
            'about.profLocVal': 'Baireni, Vyas-10, Tanahun (4 km on Vyas Marg)',
            'about.profAreaLabel': 'Total Area',
            'about.profAreaVal': '262-9-1-0 Ropani (133,582.21 sq.m.)',
            'about.profBenLabel': 'Parcels / Beneficiaries',
            'about.profBenVal': '347 Original Parcels / 231 Direct Beneficiary Families',
            'about.profCostLabel': 'Total Cost',
            'about.profCostVal': 'NPR 96,248,522.21 (NPR 9.62 Cr)',
            'about.profGazLabel': 'Gazette Approval',
            'about.profGazVal': '2078 Falgun 02 BS (Nepal Gazette)',
            'about.profFinLabel': 'Financing',
            'about.profFinVal': 'Vyas Municipality (30%), TDF Loan (70%)',
            'about.profTechLabel': 'Technical Support',
            'about.profTechVal': 'NSET Nepal & Deko-Miwa-Itapake Bhaktapur',
            'about.analysisTag': 'Analysis & Future Roadmap',
            'about.analysisHeading': 'Key Strengths & Upcoming Mega-Projects',
            'about.strengthsTitle': 'Key Strengths',
            'about.str1': 'Local Government Leadership: First model outside Kathmandu Valley operated under full municipal ownership.',
            'about.str2': 'Inclusivity: Meaningful representation of indigenous Darai, Bote, and women in an autonomous Users Committee.',
            'about.str3': 'Flexible Social Policy: Emergency sale and ownership transfer provisions even during the land-freeze period.',
            'about.futureTitle': 'Upcoming Mega-Projects',
            'about.fut1': 'Greater Baireni Project (Phase II): DPR preparation underway via DUDBC across 1,536 Ropani in Ward No. 10.',
            'about.fut2': 'Manhungkot Tourist Village: Institutional preparation for a ~700 Ropani tourism land pooling project in Ward No. 5.',
            'about.orgTag': 'Institutional Framework',
            'about.orgHeading': 'Organizational Structure & Committees',
            'about.orgSub': 'Multi-tier governance under Town Development Act 2045 (Click any committee node to view its member roster below)',
            'org.chartTitle': 'Project Organizational Structure',
            'org.chartHint': 'Click any committee or unit below to jump to its detailed member roster',
            'org.municipalExec': 'Office of Municipal Executive, Vyas Municipality',
            'org.municipalExecSub': 'Apex Local Government Authority',
            'org.tdc': 'Town Development Committee',
            'org.tdcSub': 'Policy Approval & Budget Oversight',
            'org.pmsc': 'Project Management Sub-Committee',
            'org.pmscSub': 'Overall Project Management',
            'org.agenciesTitle': 'Overall Project Management (Coordinated Agencies)',
            'org.agency1': 'District Administration Office, Tanahun',
            'org.agency2': 'Land Administration & Survey Office, Tanahun',
            'org.agency3': 'Federal Urban Development & Building Construction Office, Pokhara, Kaski',
            'org.agency4': 'Road Division & Water Supply & Sanitation Division Office, Tanahun',
            'org.agency5': 'Nepal Electricity Authority, Tanahun Distribution Center',
            'org.usersComm': "Users' Committee",
            'org.subCommTitle': 'Supporting Sub-Committees:',
            'org.monitoringSub': 'Monitoring Sub-Committee',
            'org.disputeSub': 'Dispute Management Sub-Committee',
            'org.piu': 'Project Implementation Unit (PIU)',
            'org.piuSub': 'Daily Field Execution & Technical Coordination',
            'org.nsetLabel': 'Technical Support & Advisory',
            'org.nsetName': 'National Society for Earthquake Technology - Nepal (NSET)',
            'org.piuUsersLink': "Direct field coordination between Users' Committee & PIU",
            'org.chief': 'Project Chief',
            'org.staff1': 'Engineer',
            'org.staff2': 'Architect',
            'org.staff3': 'Sub-Engineer 1',
            'org.staff4': 'Sub-Engineer 2',
            'org.staff5': 'Surveyor / Amin',
            'org.staff6': 'Social Mobilizer',
            'org.staff7': 'Office Assistant',
            'org.legendGov': 'Policy & Management Tier',
            'org.legendCoord': 'Coordinating & Community Bodies',
            'org.legendPiu': 'Project Implementation Unit (PIU)',
            'org.legendTech': 'PIU Technical & Admin Team',

            // Progress Page
            'progress.heroTitle': 'Project Outputs, Infrastructure & Milestones',
            'progress.specsHeading': 'Major Infrastructure Specifications & Status',
            'progress.contractsHeading': 'Construction Contracts & Procurement Details',
            'progress.timelineHeading': 'Key Project Milestones & Timeline',

            // Map Page
            'map.heroTitle': 'Approved Map & Land Use Plan',
            'map.tabGoogle': 'Google Satellite View',
            'map.tabMasterplan': 'Approved Masterplan Map',
            'map.tabRoads': 'Road Network & Utilities',
            'map.tableHeading': 'Approved Land Use Classification Table',
            'map.boundariesHeading': 'Four-Boundary Demarcation',
            'map.roadsHeading': 'Road Hierarchy & Lengths',

            // News & Documents & Gallery
            'news.heroTitle': 'Official Notices, Decisions & News',
            'news.catNotice': 'Notices',
            'news.catDecision': 'Decisions',
            'news.catProcurement': 'Procurement',
            'news.catNews': 'News',
            'news.like': 'Like',
            'news.liked': 'Liked',
            'news.comments': 'Comments',
            'news.share': 'Share',
            'news.copied': 'Link copied!',
            'news.reply': 'Reply',
            'news.cancel': 'Cancel',
            'news.writeComment': 'Write your comment or question...',
            'news.writeReply': 'Write a reply...',
            'news.postComment': 'Post Comment',
            'news.postReply': 'Post Reply',
            'news.noComments': 'No comments yet. Be the first to share your thoughts!',
            'news.delete': 'Delete',
            'news.deleteConfirm': 'Are you sure you want to delete this comment?',
            'news.deleted': 'Comment deleted.',
            'news.commentPosted': 'Comment posted successfully.',
            'news.replyPosted': 'Reply posted successfully.',
            'news.guestName': 'Your Name',
            'news.guestCategoryOptional': 'Role (Optional)',
            'news.postingAs': 'Posting as:',
            'news.discussionTitle': 'Discussion & Comments',
            'news.shareVia': 'Share via',
            'news.copyLink': 'Copy Link',
            'news.shareWhatsapp': 'WhatsApp',
            'news.shareFacebook': 'Facebook',
            'news.shareTwitter': 'X / Twitter',
            'news.shareNative': 'More Options',
            'news.nameRequired': 'Please enter your name (at least 2 characters).',
            'news.commentRequired': 'Please write a comment.',
            'news.loadingComments': 'Loading comments...',
            'news.justNow': 'Just now',
            'news.minutesAgo': 'm ago',
            'news.hoursAgo': 'h ago',
            'news.daysAgo': 'd ago',
            'docs.heroTitle': 'Official Documents, Acts & Policies',
            'gallery.heroTitle': 'Photo Gallery',
            'gallery.catInfra': 'Infrastructure',
            'gallery.catSite': 'Site Views',
            'gallery.catCommunity': 'Community',
            'gallery.catMaps': 'Maps',
            'common.all': 'All',
            'common.search': 'Search...',
            'common.readMore': 'Read Full Notice',
            'common.download': 'Download',
            'common.view': 'View',
            'common.bookmark': 'Bookmark',
            'common.bookmarked': 'Saved',
            'common.loading': 'Loading data...',
            'common.noData': 'No records found.',
            'common.close': 'Close',
            'common.sn': 'S.N.',
            'common.role': 'Position / Role',
            'common.nameOrg': 'Name / Office',
            'common.contact': 'Contact',
            'common.responsibility': 'Responsibility',
            'step.completed': 'Completed',
            'step.active': 'In Progress',
            'step.upcoming': 'Upcoming',

            // Contact & Grievance
            'contact.heroTitle': 'Contact & Citizen Grievances / Suggestions',
            'contact.officesHeading': 'Our Offices',
            'contact.officialsHeading': 'Key Contact Officials',
            'contact.formTag': 'Citizen Grievance & Feedback',
            'contact.formHeading': 'Online Grievance & Suggestion Form',
            'contact.formSub': 'Upon submission, you will immediately receive a Tracking Ticket No. to monitor official responses.',
            'contact.fullName': 'Full Name *',
            'contact.phone': 'Phone / Mobile *',
            'contact.email': 'Email Address',
            'contact.ward': 'Ward No.',
            'contact.kitta': 'Old / New Kitta No.',
            'contact.category': 'Category *',
            'contact.subject': 'Subject *',
            'contact.message': 'Detailed Message *',
            'contact.submitBtn': 'Submit Grievance / Suggestion',
            'contact.trackerTag': 'Ticket Tracker',
            'contact.trackerHeading': 'Track Your Grievance Status',
            'contact.trackerPlaceholder': 'e.g., BLP-2083-0001',
            'contact.trackerBtn': 'Track Status',
            'contact.adminReply': 'Official Response from Project Office:',
            'contact.noReplyYet': 'Your submission is under review by the project team.',
            'status.pending': 'Pending',
            'status.in_progress': 'In Progress',
            'status.resolved': 'Resolved',
            'status.rejected': 'Rejected'
        }
    };

    const listeners = [];

    function getLang() {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved === 'en' ? 'en' : 'ne';
    }

    function setLang(lang) {
        const next = lang === 'en' ? 'en' : 'ne';
        localStorage.setItem(STORAGE_KEY, next);
        document.documentElement.lang = next;
        applyDom(document);
        listeners.forEach(fn => {
            try { fn(next); } catch (e) { console.error(e); }
        });
        window.dispatchEvent(new CustomEvent('baireni:langchange', { detail: { lang: next } }));
        return next;
    }

    function toggle() {
        return setLang(getLang() === 'ne' ? 'en' : 'ne');
    }

    function t(key, fallback) {
        const lang = getLang();
        if (DICT[lang] && DICT[lang][key] !== undefined) return DICT[lang][key];
        if (DICT.ne[key] !== undefined) return DICT.ne[key];
        return fallback !== undefined ? fallback : key;
    }

    function field(obj, base) {
        if (!obj) return '';
        const lang = getLang();
        const primary = obj[`${base}_${lang}`];
        if (primary !== undefined && primary !== null && primary !== '') return primary;
        const alt = obj[`${base}_${lang === 'ne' ? 'en' : 'ne'}`];
        if (alt !== undefined && alt !== null && alt !== '') return alt;
        return obj[base] !== undefined && obj[base] !== null ? obj[base] : '';
    }

    function num(val) {
        if (val === undefined || val === null) return '';
        const str = String(val);
        if (getLang() === 'ne') {
            return str.replace(/[0-9]/g, d => NE_DIGITS[Number(d)]);
        }
        return str.replace(/[०-९]/g, d => EN_MAP[d] || d);
    }

    function applyDom(root) {
        const scope = root || document;
        scope.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (key) el.textContent = t(key, el.textContent);
        });
        scope.querySelectorAll('[data-i18n-html]').forEach(el => {
            const key = el.getAttribute('data-i18n-html');
            if (key) el.innerHTML = t(key, el.innerHTML);
        });
        scope.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (key) el.setAttribute('placeholder', t(key, el.getAttribute('placeholder') || ''));
        });
        scope.querySelectorAll('[data-i18n-title]').forEach(el => {
            const key = el.getAttribute('data-i18n-title');
            if (key) el.setAttribute('title', t(key, el.getAttribute('title') || ''));
        });
    }

    function onChange(fn) {
        if (typeof fn === 'function') listeners.push(fn);
    }

    // Initialize <html lang> immediately
    document.documentElement.lang = getLang();

    window.I18N = {
        getLang,
        setLang,
        toggle,
        t,
        field,
        num,
        applyDom,
        onChange,
        DICT
    };

    applyDom(document);
})();
