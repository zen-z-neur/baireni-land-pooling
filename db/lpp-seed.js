const { getLppDb, closeLppDb, LPP_TABLE_IMPORT_ORDER } = require('./lpp-database');

function round2(n) {
  return Math.round(Number(n) * 100) / 100;
}

function seedLpp() {
  const db = getLppDb();
  console.log('Seeding Baireni relational .lpp database (data/baireni-project.lpp)...');

  db.exec('PRAGMA foreign_keys = OFF;');
  try {
    db.exec('BEGIN;');
    for (const table of [...LPP_TABLE_IMPORT_ORDER].reverse()) {
      db.exec(`DELETE FROM "${table}";`);
    }
    db.exec("DELETE FROM sqlite_sequence WHERE name LIKE 'tbl%';");

    // 1. tblProjectInfo
    db.prepare(`
      INSERT INTO tblProjectInfo (
        Id, ProjectName, Province, District, Municipality, WardNo, ProjectSite,
        ImplementingAgency, ConsultingAgency, GazetteNotificationNumber, GazetteDate,
        ProjectStartDate, ProjectEndDate, ProjectNotes
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'Baireni Land Pooling Project (Phase - I)',
      'Gandaki Province',
      'Tanahun',
      'Vyas Municipality',
      '10',
      'Baireni (approx. 4 km north of Bhorletar Chowk along Vyas Marg)',
      'Vyas Municipality / Project Implementation Unit (PIU) Baireni',
      'NSET Nepal & Deko-Miwa-Itapake Bhaktapur',
      'Nepal Gazette Vol. 71, No. 54',
      '2078-11-02 BS (2022-02-14 AD)',
      '2077-08-30 BS',
      '2083-12-30 BS',
      'First municipality-led land pooling project in Gandaki Province covering 262-9-1-0 Ropani (133,582.21 sq.m.), 347 original parcels, and 231 beneficiary families.'
    );

    // 2. tblProjectSettings
    db.prepare(`
      INSERT INTO tblProjectSettings (
        Id, TraditionalAreaUnit, DateFormat, DocumentLanguage, MinPlotAreaSqm,
        ParcelNumberFormat, ParcelNumberPadding, ParcelNumberPrefix,
        AreaSqmDecimalPlaces, TraditionalAreaLowestUnitDecimalPlaces,
        CoordinateSystemCode, DatumCode
      ) VALUES (1, 'RAPD', 'BS', 'ne', 79.49, '{BLOCK}-{SEQ}', 3, 'BP-', 2, 1, 'EPSG:32645', 'WGS84')
    `).run();

    // 3. tblPlotTypes (6 types)
    const insertPlotType = db.prepare(`
      INSERT INTO tblPlotTypes (TypeName, TypeCode, IsSystemDefault, Description, DisplayOrder, IsActive)
      VALUES (?, ?, ?, ?, ?, 1)
    `);
    const plotTypes = [
      ['Private Residential', 'PRV', 1, 'Serviced private residential plots returned to original landowners', 1],
      ['Sales Plot', 'SAL', 1, 'Cost-recovery reserve plots allocated to repay TDF loan & infrastructure cost', 2],
      ['Open Space / Park', 'OPN', 1, 'Community green park and civic open space (DUDBC Kaski investment)', 3],
      ['Institutional', 'INS', 0, 'Public service, ward office, school, or community facility plots', 4],
      ['Commercial', 'COM', 0, 'Mixed-use or local commercial frontage plots', 5],
      ['Utility / Road', 'UTL', 1, 'Roads, tick drains, water pump stations, and electrical utility corridors', 6]
    ];
    const plotTypeIds = {};
    for (const pt of plotTypes) {
      plotTypeIds[pt[1]] = Number(insertPlotType.run(...pt).lastInsertRowid);
    }

    // 4. tblImportSessions (initial baseline seed marker)
    const sessionRes = db.prepare(`
      INSERT INTO tblImportSessions (SourceFileName, SourceFilePath, TotalRowsInFile, TotalRowsImported, TotalRowsInvalid, IsReplaced, Notes)
      VALUES ('baireni-initial-seed.lpp', 'db/lpp-seed.js', 6, 6, 0, 0, 'Initial relational sample seed modeled after Re-Plot Land Readjustment Software schema')
    `).run();
    const sessionId = Number(sessionRes.lastInsertRowid);

    // 5. tblLandOwners (5 owners, incl. Ram Bahadur Darai matching kitta 142)
    const insertOwner = db.prepare(`
      INSERT INTO tblLandOwners (
        FullName, FullNameNe, FatherOrSpouseName, Gender,
        CitizenshipNumber, CitizenshipIssueDistrict, CitizenshipIssueDate,
        PermanentAddress, TemporaryAddress, ContactNumber, Email,
        IdentificationMethod, MatchConfidenceScore, NeedsManualReview
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const owners = [
      ['Ram Bahadur Darai', 'राम बहादुर दरै', 'Surya Bahadur Darai', 'Male', '39-01-74-01428', 'Tanahun', '2054-06-12', 'Vyas-10, Baireni, Tanahun', 'Vyas-10, Baireni', '+977 9846123456', 'citizen@baireni.gov.np', 'citizenship', 1.0, 0],
      ['Shriram Kunwar', 'श्रीराम कुँवर', 'Krishna Bahadur Kunwar', 'Male', '39-01-68-02114', 'Tanahun', '2048-03-22', 'Vyas-10, Baireni, Tanahun', 'Vyas-10, Baireni', '+977 9846541425', '', 'citizenship', 1.0, 0],
      ['Sita Devi Paudel', 'सीता देवी पौडेल', 'Hari Prasad Paudel', 'Female', '39-01-72-03891', 'Tanahun', '2052-11-05', 'Vyas-10, Baireni, Tanahun', 'Vyas-10, Baireni', '+977 9846234567', 'sita.paudel@example.com', 'citizenship', 0.98, 0],
      ['Kham Bahadur Darai', 'खम बहादुर दरै', 'Dhan Bahadur Darai', 'Male', '39-01-70-04422', 'Tanahun', '2050-09-18', 'Vyas-10, Baireni, Tanahun', 'Vyas-10, Baireni', '+977 9846311223', '', 'citizenship', 0.99, 0],
      ['Hom Bahadur Bote', 'होम बहादुर बोटे', 'Bir Bahadur Bote', 'Male', '39-01-75-05109', 'Tanahun', '2055-02-14', 'Vyas-10, Bote Gaun, Tanahun', 'Vyas-10, Baireni', '+977 9846455667', '', 'citizenship', 0.95, 0]
    ];
    const ownerIds = owners.map((o) => Number(insertOwner.run(...o).lastInsertRowid));

    // 6. tblMalpotReferences (5 records)
    const insertMalpot = db.prepare(`
      INSERT INTO tblMalpotReferences (LandOwnerId, MothNo, PaanaNo) VALUES (?, ?, ?)
    `);
    const malpotData = [
      [ownerIds[0], 'M-1042', 'P-142'],
      [ownerIds[1], 'M-1018', 'P-118'],
      [ownerIds[2], 'M-1215', 'P-215'],
      [ownerIds[3], 'M-1289', 'P-289'],
      [ownerIds[4], 'M-1304', 'P-304']
    ];
    const malpotIds = malpotData.map((m) => Number(insertMalpot.run(...m).lastInsertRowid));

    // 7. tblBlocks (3 blocks)
    const insertBlock = db.prepare(`
      INSERT INTO tblBlocks (BlockName, BlockCode, BlockDepth, BlockLength, BlockLandUse, BlockArea, Description)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const blocks = [
      ['Block A (Main Road Sector)', 'BLK-A', 42.0, 185.0, 'Residential / Mixed', 31500.0, 'Primary frontage along 8m main Vyas Marg access corridor'],
      ['Block B (Central Residential)', 'BLK-B', 38.5, 210.0, 'Residential', 42800.0, 'Central residential cluster connected to 7m collector and 6m internal roads'],
      ['Block C (Community & Riverside)', 'BLK-C', 35.0, 170.0, 'Residential / Open Space', 28400.0, 'Eastern/western sector near Madi ridge and DUDBC green park']
    ];
    const blockIds = blocks.map((b) => Number(insertBlock.run(...b).lastInsertRowid));

    // 8. tblRoads (4 roads matching Baireni specs: 4,191m total)
    const insertRoad = db.prepare(`
      INSERT INTO tblRoads (RoadName, RoadCode, RoadStatus, SurfaceType, RoadWidth, RightOfWayWidth, RoadType, Description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const roads = [
      ['Main Access Road (8m)', 'RD-8M', 'under_construction', 'Blacktopped', 8.0, 10.0, 'Main', 'Primary 8m blacktopped corridor (422m) with covered tick drains & street lights'],
      ['Collector Road (7m)', 'RD-7M', 'under_construction', 'Blacktopped', 7.0, 8.5, 'Collector', 'Collector 7m road network (1,215m) with RCC covered drains on both sides'],
      ['Internal Residential Road (6m)', 'RD-6M', 'under_construction', 'Blacktopped', 6.0, 7.0, 'Internal', 'Internal residential access roads (2,220m) with closed-loop HDPE water lines'],
      ['Branch Access Road (4m)', 'RD-4M', 'under_construction', 'Blacktopped', 4.0, 5.0, 'Branch', 'Branch access lanes (334m) serving smaller parcels']
    ];
    const roadIds = roads.map((r) => Number(insertRoad.run(...r).lastInsertRowid));

    // 9. tblBaselineParcels (6 realistic parcels incl. kitta 142 on 032-0980)
    const insertBaseline = db.prepare(`
      INSERT INTO tblBaselineParcels (
        ImportSessionId, LandOwnerId, MalpotReferenceId, MapSheetNo, ParcelNo, FullUniqueParcelCode,
        Province, District, Municipality, WardNo,
        OriginalAreaSqm, FieldMeasuredAreaSqm, EffectiveAreaSqm, IsEffectiveAreaManual,
        LandUse, LandOwnershipType, HasTenant, TenantName, Remarks
      ) VALUES (?, ?, ?, ?, ?, ?, 'Gandaki', 'Tanahun', 'Vyas Municipality', '10', ?, ?, ?, 0, ?, ?, ?, ?, ?)
    `);
    const baselineSeeds = [
      { ownerIdx: 0, malpotIdx: 0, sheet: '032-0980', kitta: '142', orig: 625.40, field: 620.00, eff: 620.00, use: 'Residential', type: 'Raikar', tenant: 0, tenantName: '', remarks: 'Shresta reconciled with Survey & Land Revenue office Tanahun' },
      { ownerIdx: 1, malpotIdx: 1, sheet: '032-0980', kitta: '118', orig: 1017.47, field: 1012.00, eff: 1012.00, use: 'Mixed Residential', type: 'Raikar', tenant: 0, tenantName: '', remarks: 'Main 8m road frontage parcel; new Lalpurja issued' },
      { ownerIdx: 2, malpotIdx: 2, sheet: '032-0981', kitta: '215', orig: 480.25, field: 480.25, eff: 480.25, use: 'Residential', type: 'Raikar', tenant: 0, tenantName: '', remarks: 'Field boundary verified; awaiting final Lalpurja print' },
      { ownerIdx: 3, malpotIdx: 3, sheet: '032-0981', kitta: '289', orig: 763.10, field: 758.50, eff: 758.50, use: 'Residential', type: 'Raikar', tenant: 1, tenantName: 'Bikram Darai', remarks: 'Co-owned family parcel aligned with approved block plan' },
      { ownerIdx: 4, malpotIdx: 4, sheet: '032-0982', kitta: '304', orig: 355.80, field: 355.80, eff: 355.80, use: 'Residential', type: 'Raikar', tenant: 0, tenantName: '', remarks: 'Small plot waiver applied for inclusive community retention' },
      { ownerIdx: 1, malpotIdx: 1, sheet: '032-0982', kitta: '077', orig: 890.50, field: 886.00, eff: 886.00, use: 'Religious / Trust', type: 'Guthi', tenant: 0, tenantName: '', remarks: 'Guthi parcel coordinated per Guthi Corporation Act 2033 BS' }
    ];
    const baselineIds = baselineSeeds.map((p) => {
      const code = `VYAS-10-${p.sheet}-${p.kitta}`;
      return Number(insertBaseline.run(
        sessionId, ownerIds[p.ownerIdx], malpotIds[p.malpotIdx],
        p.sheet, p.kitta, code,
        p.orig, p.field, p.eff,
        p.use, p.type, p.tenant, p.tenantName, p.remarks
      ).lastInsertRowid);
    });

    // 10. tblBaselineParcelCoOwners (2 records)
    const insertCoOwner = db.prepare(`
      INSERT INTO tblBaselineParcelCoOwners (BaselineParcelId, LandOwnerId, OwnershipSharePercent)
      VALUES (?, ?, ?)
    `);
    insertCoOwner.run(baselineIds[3], ownerIds[0], 25.0);
    insertCoOwner.run(baselineIds[0], ownerIds[3], 15.0);

    // 11. tblReplottedParcels (6 plots across blocks, plot types, and all 4 LalpurjaStatus values)
    const insertReplotted = db.prepare(`
      INSERT INTO tblReplottedParcels (
        BlockId, PlotTypeId, SystemGeneratedNumber, DerivedNumber, BlockSequenceNumber,
        ActiveNumberType, PlotAreaSqm, LalpurjaStatus, LalpurjaNo, Notes
      ) VALUES (?, ?, ?, ?, ?, 'DerivedNumber', ?, ?, ?, ?)
    `);
    const replottedSeeds = [
      { blockIdx: 1, type: 'PRV', sys: 'SYS-0042', der: 'BP-B-014', seq: 14, area: 421.60, status: 'shresta_matched', lpNo: '', notes: 'Assigned plot for Sabik Kitta 142 (Ram Bahadur Darai)' },
      { blockIdx: 0, type: 'PRV', sys: 'SYS-0008', der: 'BP-A-003', seq: 3, area: 668.00, status: 'lalpurja_issued', lpNo: 'TN-10-2083-0041', notes: 'New Lalpurja issued & handed over' },
      { blockIdx: 1, type: 'PRV', sys: 'SYS-0065', der: 'BP-B-022', seq: 22, area: 336.20, status: 'survey_verified', lpNo: '', notes: 'Boundary beacons installed; awaiting shresta reconciliation' },
      { blockIdx: 2, type: 'PRV', sys: 'SYS-0093', der: 'BP-C-009', seq: 9, area: 512.00, status: 'shresta_matched', lpNo: '', notes: 'Matched with Survey Office Tanahun map sheet' },
      { blockIdx: 2, type: 'PRV', sys: 'SYS-0118', der: 'BP-C-015', seq: 15, area: 263.30, status: 'pending', lpNo: '', notes: 'Verification queued with PIU surveyor' },
      { blockIdx: 0, type: 'SAL', sys: 'SYS-0127', der: 'BP-A-017', seq: 17, area: 611.34, status: 'survey_verified', lpNo: '', notes: 'Guthi exchange allocation & partial sales reserve adjustment' }
    ];
    const replottedIds = replottedSeeds.map((rp) => Number(insertReplotted.run(
      blockIds[rp.blockIdx], plotTypeIds[rp.type],
      rp.sys, rp.der, rp.seq,
      rp.area, rp.status, rp.lpNo, rp.notes
    ).lastInsertRowid));

    // 12. tblReplottedParcelOwners + tblOriginalToReplottedMaps + tblParcelFrontages
    const insertReplotOwner = db.prepare(`
      INSERT INTO tblReplottedParcelOwners (ReplottedParcelId, LandOwnerId, OwnershipSharePercent)
      VALUES (?, ?, ?)
    `);
    const insertMap = db.prepare(`
      INSERT INTO tblOriginalToReplottedMaps (BaselineParcelId, ReplottedParcelId, ContributedAreaSqm)
      VALUES (?, ?, ?)
    `);
    const insertFrontage = db.prepare(`
      INSERT INTO tblParcelFrontages (BaselineParcelId, ReplottedParcelId, RoadId, FacingDirection, FrontageLength)
      VALUES (?, ?, ?, ?, ?)
    `);

    const roadAssignments = [1, 0, 2, 1, 3, 0];
    const directions = ['East', 'South', 'North', 'West', 'East', 'South'];
    const frontageLengths = [16.5, 22.0, 14.0, 18.2, 12.5, 20.0];

    baselineSeeds.forEach((bp, i) => {
      insertReplotOwner.run(replottedIds[i], ownerIds[bp.ownerIdx], 100);
      insertMap.run(baselineIds[i], replottedIds[i], round2(bp.eff * 0.32));
      insertFrontage.run(baselineIds[i], replottedIds[i], roadIds[roadAssignments[i]], directions[i], frontageLengths[i]);
    });

    // 13. tblContributionCategories (4 categories)
    const insertCat = db.prepare(`
      INSERT INTO tblContributionCategories (
        CategoryName, CategoryNameNe, ContributionType, IsDeduction, RateType, Rate,
        FormulaType, ApplicableAreaRule, ApplicableAreaLimit, DisplayOrder, Notes
      ) VALUES (?, ?, ?, 1, 'percent', ?, 'percentage_of_effective_area', ?, ?, ?, ?)
    `);
    const categories = [
      ['Road Infrastructure (General)', 'सडक तथा ढल पूर्वाधार योगदान', 'general', 19.34, 'all', 0, 1, 'Shared contribution for 4,191m road & tick-drain corridor'],
      ['Open Space & Park (General)', 'खुल्ला सार्वजनिक क्षेत्र तथा पार्क योगदान', 'general', 8.05, 'all', 0, 2, 'Shared contribution for 21-2-0-4 Ropani green park (DUDBC)'],
      ['Sales Plot Cost Recovery', 'बिक्रीयोग्य घडेरी (लागत असुली) योगदान', 'deduction', 4.75, 'all', 0, 3, 'Self-financing reserve for TDF 70% infrastructure loan repayment'],
      ['Corner / 8m Main Road Premium', 'मुख्य ८ मिटर सडक विशेष योगदान', 'specific', 2.00, 'frontage_8m', 0, 4, 'Additional specific contribution applied to direct 8m frontage plots']
    ];
    const catIds = categories.map((c) => Number(insertCat.run(...c).lastInsertRowid));

    // 14. tblParcelContributions + tblParcelContributionSummaries
    const insertContrib = db.prepare(`
      INSERT INTO tblParcelContributions (
        BaselineParcelId, ContributionCategoryId, ApplicableAreaSqm, RateApplied,
        ContributionAmountSqm, IsManualOverride, ManualOverrideValueSqm, ManualOverrideReason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertSummary = db.prepare(`
      INSERT INTO tblParcelContributionSummaries (
        BaselineParcelId, ReplottedParcelId, OriginalAreaSqm, EffectiveAreaSqm,
        TotalGeneralContributionSqm, TotalSpecificContributionSqm, TotalDeductionSqm,
        TotalContributionSqm, TotalContributionPercent, NetReturnableAreaSqm,
        ReplottedAreaAssignedSqm, AreaDifferenceSqm, CashCompensationAmount,
        IsFinalized, FinalizedDate
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const NPR_PER_SQM = 15000; // Valuation basis for small area adjustment cash compensation
    baselineSeeds.forEach((bp, i) => {
      const bId = baselineIds[i];
      const rpId = replottedIds[i];
      const assignedArea = replottedSeeds[i].area;

      // General 1: Road (19.34%)
      const cRoad = round2(bp.eff * 0.1934);
      insertContrib.run(bId, catIds[0], bp.eff, 19.34, cRoad, 0, 0, '');

      // General 2: Open space (8.05%) — small plot waiver reduces to 2.05% for parcel 304
      const isSmallPlot = bp.kitta === '304';
      const openRate = isSmallPlot ? 2.05 : 8.05;
      const cOpen = round2(bp.eff * (openRate / 100));
      insertContrib.run(bId, catIds[1], bp.eff, openRate, cOpen, isSmallPlot ? 1 : 0, isSmallPlot ? cOpen : 0, isSmallPlot ? 'Small plot waiver policy applied' : '');

      // Deduction: Sales plot (4.75%)
      const cSales = round2(bp.eff * 0.0475);
      insertContrib.run(bId, catIds[2], bp.eff, 4.75, cSales, 0, 0, '');

      // Specific: 8m main road (2%) only on parcels assigned RD-8M (index 1 & 5)
      let cSpec = 0;
      if (roadAssignments[i] === 0) {
        cSpec = round2(bp.eff * 0.02);
        insertContrib.run(bId, catIds[3], bp.eff, 2.0, cSpec, 0, 0, '');
      }

      const totalGeneral = round2(cRoad + cOpen);
      const totalSpecific = cSpec;
      const totalDeduction = cSales;
      const totalContribution = round2(totalGeneral + totalSpecific + totalDeduction);
      const totalPct = round2((totalContribution / bp.eff) * 100);
      const netReturnable = round2(bp.eff - totalContribution);
      const areaDiff = round2(assignedArea - netReturnable);
      const cashComp = round2(areaDiff * NPR_PER_SQM);
      const isFinalized = ['shresta_matched', 'lalpurja_issued'].includes(replottedSeeds[i].status) ? 1 : 0;

      insertSummary.run(
        bId, rpId, bp.orig, bp.eff,
        totalGeneral, totalSpecific, totalDeduction,
        totalContribution, totalPct, netReturnable,
        assignedArea, areaDiff, cashComp,
        isFinalized, isFinalized ? '2083-01-15' : ''
      );
    });

    // 15. tblBuildingInventories (2 buildings)
    const insertBuilding = db.prepare(`
      INSERT INTO tblBuildingInventories (
        BaselineParcelId, BuildingCode, BuildingName, OwnerName, BuildingUse,
        ConstructionType, StoreyCount, PlinthAreaSqm, BuildingCondition, Notes, SurveyDate
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertBuilding.run(
      baselineIds[0], 'BLD-142-A', 'Darai Family Residence', 'Ram Bahadur Darai',
      'Residential', 'RCC Frame', 2, 86.5, 'Good', 'Retained within Block B layout with road setback clearance', '2080-03-14'
    );
    insertBuilding.run(
      baselineIds[1], 'BLD-118-A', 'Kunwar House & Shopfront', 'Shriram Kunwar',
      'Mixed Use', 'RCC Frame', 3, 124.0, 'Excellent', 'Located along 8m main corridor; plinth preserved', '2080-03-18'
    );

    // 16. tblPolicySets + tblPolicyClauses + tblPolicyParameters
    const polRes = db.prepare(`
      INSERT INTO tblPolicySets (
        PolicyGroupKey, PolicyCode, PolicyName, PolicyType, VersionNo, Status, IsLocked,
        EffectiveFrom, ApprovedDate, SourceTitle, Notes
      ) VALUES ('contribution_policy', 'BAIRENI-POL-2078', 'Baireni Land Pooling Contribution & Return Policy', 'contribution', '1.0', 'active', 1, '2078-11-02', '2080-04-32', 'Vyas TDC Approved Policy & Long Sheet', 'Governing deduction ratios, minimum plot size, and cash compensation rules')
    `).run();
    const policyId = Number(polRes.lastInsertRowid);

    const insertClause = db.prepare(`
      INSERT INTO tblPolicyClauses (PolicySetId, ParentClauseId, ClauseCode, Heading, Description, PolicySection, DisplayOrder)
      VALUES (?, NULL, ?, ?, ?, ?, ?)
    `);
    const c1 = Number(insertClause.run(policyId, 'CL-01', 'General Infrastructure & Open Space Contribution', 'All baseline parcels contribute equitably toward 19.34% roads/drains, 8.05% DUDBC open space/parks, and 4.75% sales reserve plots.', 'Contributions', 1).lastInsertRowid);
    const c2 = Number(insertClause.run(policyId, 'CL-02', 'Minimum Returnable Plot Area & Small Plot Relief', 'Minimum serviced plot area is set to 79.49 sq.m. (2.5 Aana); marginal parcels receive reduced open-space contribution.', 'Equity', 2).lastInsertRowid);
    const c3 = Number(insertClause.run(policyId, 'CL-03', 'Area Difference & Cash Compensation', 'Minor variance between net returnable area and replotted plot area is settled via official cash compensation valuation.', 'Settlement', 3).lastInsertRowid);

    const insertParam = db.prepare(`
      INSERT INTO tblPolicyParameters (PolicySetId, PolicyClauseId, ParameterKey, Label, ValueType, ValueText, DefaultValueText, Unit, Description, DisplayOrder)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertParam.run(policyId, c1, 'general_road_pct', 'Road & Drain Contribution Rate', 'number', '19.34', '19.34', '%', 'Percentage dedicated to 4,191m road & drainage network', 1);
    insertParam.run(policyId, c1, 'open_space_pct', 'Public Open Space Rate', 'number', '8.05', '8.05', '%', 'Percentage dedicated to DUDBC green park & open space', 2);
    insertParam.run(policyId, c2, 'min_plot_area_sqm', 'Minimum Serviced Plot Area', 'number', '79.49', '79.49', 'sq.m.', 'Minimum developed residential plot area (approx. 2.5 Aana)', 3);
    insertParam.run(policyId, c3, 'cash_comp_rate_npr_sqm', 'Cash Compensation Rate', 'number', '15000', '15000', 'NPR/sq.m.', 'Valuation rate used to settle small net-area differences', 4);

    db.exec('COMMIT;');
  } catch (err) {
    try { db.exec('ROLLBACK;'); } catch (_) {}
    throw err;
  } finally {
    db.exec('PRAGMA foreign_keys = ON;');
  }

  console.log(`LPP seed complete (data/baireni-project.lpp)!
  - Plot types: 6 | Blocks: 3 | Roads: 4
  - Landowners: 5 | Malpot refs: 5
  - Baseline parcels: 6 | Co-owners: 2 | Replotted parcels: 6
  - Contribution categories: 4 | Summaries: 6 | Buildings: 2
  - Policy sets: 1 (clauses: 3, parameters: 4)`);
}

if (require.main === module) {
  try {
    seedLpp();
  } finally {
    closeLppDb();
  }
}

module.exports = { seedLpp };
