PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS tblProjectInfo (
  Id INTEGER PRIMARY KEY,
  ProjectName TEXT NOT NULL DEFAULT '',
  Province TEXT DEFAULT '',
  District TEXT DEFAULT '',
  Municipality TEXT DEFAULT '',
  WardNo TEXT DEFAULT '',
  ProjectSite TEXT DEFAULT '',
  ImplementingAgency TEXT DEFAULT '',
  ConsultingAgency TEXT DEFAULT '',
  GazetteNotificationNumber TEXT DEFAULT '',
  GazetteDate TEXT DEFAULT '',
  ProjectStartDate TEXT DEFAULT '',
  ProjectEndDate TEXT DEFAULT '',
  ProjectNotes TEXT DEFAULT '',
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now')),
  LastModifiedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblProjectSettings (
  Id INTEGER PRIMARY KEY,
  TraditionalAreaUnit TEXT NOT NULL DEFAULT 'RAPD' CHECK(TraditionalAreaUnit IN ('RAPD', 'BKD')),
  DateFormat TEXT DEFAULT 'BS',
  DocumentLanguage TEXT DEFAULT 'ne',
  MinPlotAreaSqm REAL DEFAULT 79.49,
  ParcelNumberFormat TEXT DEFAULT '{BLOCK}-{SEQ}',
  ParcelNumberPadding INTEGER DEFAULT 3,
  ParcelNumberPrefix TEXT DEFAULT 'BP-',
  AreaSqmDecimalPlaces INTEGER DEFAULT 2,
  TraditionalAreaLowestUnitDecimalPlaces INTEGER DEFAULT 1,
  CoordinateSystemCode TEXT DEFAULT 'EPSG:32645',
  DatumCode TEXT DEFAULT 'WGS84',
  LastModifiedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblPlotTypes (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  TypeName TEXT NOT NULL,
  TypeCode TEXT UNIQUE NOT NULL,
  IsSystemDefault INTEGER NOT NULL DEFAULT 0,
  Description TEXT DEFAULT '',
  DisplayOrder INTEGER NOT NULL DEFAULT 0,
  IsActive INTEGER NOT NULL DEFAULT 1,
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblLandOwners (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  FullName TEXT NOT NULL,
  FullNameNe TEXT DEFAULT '',
  FatherOrSpouseName TEXT DEFAULT '',
  Gender TEXT DEFAULT '',
  CitizenshipNumber TEXT DEFAULT '',
  CitizenshipIssueDistrict TEXT DEFAULT '',
  CitizenshipIssueDate TEXT DEFAULT '',
  PermanentAddress TEXT DEFAULT '',
  TemporaryAddress TEXT DEFAULT '',
  ContactNumber TEXT DEFAULT '',
  Email TEXT DEFAULT '',
  IdentificationMethod TEXT DEFAULT 'citizenship',
  MatchConfidenceScore REAL DEFAULT 1.0,
  NeedsManualReview INTEGER NOT NULL DEFAULT 0,
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now')),
  LastModifiedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblMalpotReferences (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  LandOwnerId INTEGER NOT NULL REFERENCES tblLandOwners(Id) ON DELETE CASCADE,
  MothNo TEXT DEFAULT '',
  PaanaNo TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS tblImportSessions (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  SourceFileName TEXT NOT NULL,
  SourceFilePath TEXT DEFAULT '',
  ImportDate TEXT NOT NULL DEFAULT (datetime('now')),
  TotalRowsInFile INTEGER DEFAULT 0,
  TotalRowsImported INTEGER DEFAULT 0,
  TotalRowsInvalid INTEGER DEFAULT 0,
  IsReplaced INTEGER NOT NULL DEFAULT 0,
  Notes TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS tblBaselineParcels (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  ImportSessionId INTEGER REFERENCES tblImportSessions(Id) ON DELETE SET NULL,
  LandOwnerId INTEGER NOT NULL REFERENCES tblLandOwners(Id) ON DELETE CASCADE,
  MalpotReferenceId INTEGER REFERENCES tblMalpotReferences(Id) ON DELETE SET NULL,
  MapSheetNo TEXT DEFAULT '',
  ParcelNo TEXT NOT NULL,
  FullUniqueParcelCode TEXT DEFAULT '',
  Province TEXT DEFAULT '',
  District TEXT DEFAULT '',
  Municipality TEXT DEFAULT '',
  WardNo TEXT DEFAULT '',
  OriginalAreaSqm REAL DEFAULT 0,
  FieldMeasuredAreaSqm REAL DEFAULT 0,
  EffectiveAreaSqm REAL DEFAULT 0,
  IsEffectiveAreaManual INTEGER NOT NULL DEFAULT 0,
  LandUse TEXT DEFAULT 'Residential',
  LandOwnershipType TEXT DEFAULT 'Raikar',
  HasTenant INTEGER NOT NULL DEFAULT 0,
  TenantName TEXT DEFAULT '',
  Remarks TEXT DEFAULT '',
  GeometryGeoJson TEXT DEFAULT '',
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now')),
  LastModifiedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblBaselineParcelCoOwners (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  BaselineParcelId INTEGER NOT NULL REFERENCES tblBaselineParcels(Id) ON DELETE CASCADE,
  LandOwnerId INTEGER NOT NULL REFERENCES tblLandOwners(Id) ON DELETE CASCADE,
  OwnershipSharePercent REAL NOT NULL DEFAULT 0,
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblBlocks (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  BlockName TEXT NOT NULL,
  BlockCode TEXT UNIQUE NOT NULL,
  BlockDepth REAL DEFAULT 0,
  BlockLength REAL DEFAULT 0,
  BlockLandUse TEXT DEFAULT 'Residential',
  BlockArea REAL DEFAULT 0,
  Description TEXT DEFAULT '',
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now')),
  LastModifiedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblRoads (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  RoadName TEXT NOT NULL,
  RoadCode TEXT UNIQUE NOT NULL,
  RoadStatus TEXT DEFAULT 'under_construction',
  SurfaceType TEXT DEFAULT 'Blacktopped',
  RoadWidth REAL DEFAULT 0,
  RightOfWayWidth REAL DEFAULT 0,
  RoadType TEXT DEFAULT 'Internal',
  Description TEXT DEFAULT '',
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now')),
  LastModifiedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblReplottedParcels (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  BlockId INTEGER REFERENCES tblBlocks(Id) ON DELETE SET NULL,
  PlotTypeId INTEGER REFERENCES tblPlotTypes(Id) ON DELETE SET NULL,
  SystemGeneratedNumber TEXT DEFAULT '',
  DerivedNumber TEXT DEFAULT '',
  BlockSequenceNumber INTEGER DEFAULT 0,
  ActiveNumberType TEXT DEFAULT 'DerivedNumber',
  PlotAreaSqm REAL DEFAULT 0,
  LalpurjaStatus TEXT NOT NULL DEFAULT 'pending',
  LalpurjaNo TEXT DEFAULT '',
  Notes TEXT DEFAULT '',
  GeometryGeoJson TEXT DEFAULT '',
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now')),
  LastModifiedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblReplottedParcelOwners (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  ReplottedParcelId INTEGER NOT NULL REFERENCES tblReplottedParcels(Id) ON DELETE CASCADE,
  LandOwnerId INTEGER NOT NULL REFERENCES tblLandOwners(Id) ON DELETE CASCADE,
  OwnershipSharePercent REAL NOT NULL DEFAULT 100,
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblOriginalToReplottedMaps (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  BaselineParcelId INTEGER NOT NULL REFERENCES tblBaselineParcels(Id) ON DELETE CASCADE,
  ReplottedParcelId INTEGER NOT NULL REFERENCES tblReplottedParcels(Id) ON DELETE CASCADE,
  ContributedAreaSqm REAL DEFAULT 0,
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblParcelFrontages (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  BaselineParcelId INTEGER REFERENCES tblBaselineParcels(Id) ON DELETE CASCADE,
  ReplottedParcelId INTEGER REFERENCES tblReplottedParcels(Id) ON DELETE CASCADE,
  RoadId INTEGER NOT NULL REFERENCES tblRoads(Id) ON DELETE CASCADE,
  FacingDirection TEXT DEFAULT '',
  FrontageLength REAL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS tblContributionCategories (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  CategoryName TEXT NOT NULL,
  CategoryNameNe TEXT DEFAULT '',
  ContributionType TEXT NOT NULL DEFAULT 'general',
  IsDeduction INTEGER NOT NULL DEFAULT 1,
  RateType TEXT DEFAULT 'percent',
  Rate REAL DEFAULT 0,
  FormulaType TEXT DEFAULT 'percentage_of_effective_area',
  ApplicableAreaRule TEXT DEFAULT 'all',
  ApplicableAreaLimit REAL DEFAULT 0,
  DisplayOrder INTEGER NOT NULL DEFAULT 0,
  Notes TEXT DEFAULT '',
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblParcelContributions (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  BaselineParcelId INTEGER NOT NULL REFERENCES tblBaselineParcels(Id) ON DELETE CASCADE,
  ContributionCategoryId INTEGER NOT NULL REFERENCES tblContributionCategories(Id) ON DELETE CASCADE,
  ApplicableAreaSqm REAL DEFAULT 0,
  RateApplied REAL DEFAULT 0,
  ContributionAmountSqm REAL DEFAULT 0,
  IsManualOverride INTEGER NOT NULL DEFAULT 0,
  ManualOverrideValueSqm REAL DEFAULT 0,
  ManualOverrideReason TEXT DEFAULT '',
  CalculatedDate TEXT NOT NULL DEFAULT (datetime('now')),
  LastModifiedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblParcelContributionSummaries (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  BaselineParcelId INTEGER NOT NULL REFERENCES tblBaselineParcels(Id) ON DELETE CASCADE,
  ReplottedParcelId INTEGER REFERENCES tblReplottedParcels(Id) ON DELETE SET NULL,
  OriginalAreaSqm REAL DEFAULT 0,
  EffectiveAreaSqm REAL DEFAULT 0,
  TotalGeneralContributionSqm REAL DEFAULT 0,
  TotalSpecificContributionSqm REAL DEFAULT 0,
  TotalDeductionSqm REAL DEFAULT 0,
  TotalContributionSqm REAL DEFAULT 0,
  TotalContributionPercent REAL DEFAULT 0,
  NetReturnableAreaSqm REAL DEFAULT 0,
  ReplottedAreaAssignedSqm REAL DEFAULT 0,
  AreaDifferenceSqm REAL DEFAULT 0,
  CashCompensationAmount REAL DEFAULT 0,
  IsFinalized INTEGER NOT NULL DEFAULT 0,
  FinalizedDate TEXT DEFAULT '',
  LastCalculatedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblBuildingInventories (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  BaselineParcelId INTEGER REFERENCES tblBaselineParcels(Id) ON DELETE SET NULL,
  BuildingCode TEXT DEFAULT '',
  BuildingName TEXT DEFAULT '',
  OwnerName TEXT DEFAULT '',
  BuildingUse TEXT DEFAULT 'Residential',
  ConstructionType TEXT DEFAULT '',
  StoreyCount INTEGER DEFAULT 1,
  PlinthAreaSqm REAL DEFAULT 0,
  BuildingCondition TEXT DEFAULT 'Good',
  Notes TEXT DEFAULT '',
  SurveyDate TEXT DEFAULT '',
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now')),
  LastModifiedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblPolicySets (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  PolicyGroupKey TEXT DEFAULT '',
  PolicyCode TEXT UNIQUE NOT NULL,
  PolicyName TEXT NOT NULL,
  PolicyType TEXT DEFAULT 'contribution',
  VersionNo TEXT DEFAULT '1.0',
  Status TEXT DEFAULT 'active',
  IsLocked INTEGER NOT NULL DEFAULT 0,
  EffectiveFrom TEXT DEFAULT '',
  ApprovedDate TEXT DEFAULT '',
  SourceTitle TEXT DEFAULT '',
  Notes TEXT DEFAULT '',
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now')),
  LastModifiedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblPolicyClauses (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  PolicySetId INTEGER NOT NULL REFERENCES tblPolicySets(Id) ON DELETE CASCADE,
  ParentClauseId INTEGER REFERENCES tblPolicyClauses(Id) ON DELETE SET NULL,
  ClauseCode TEXT DEFAULT '',
  Heading TEXT NOT NULL,
  Description TEXT DEFAULT '',
  PolicySection TEXT DEFAULT '',
  DisplayOrder INTEGER NOT NULL DEFAULT 0,
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now')),
  LastModifiedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblPolicyParameters (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  PolicySetId INTEGER NOT NULL REFERENCES tblPolicySets(Id) ON DELETE CASCADE,
  PolicyClauseId INTEGER REFERENCES tblPolicyClauses(Id) ON DELETE SET NULL,
  ParameterKey TEXT NOT NULL,
  Label TEXT NOT NULL,
  ValueType TEXT DEFAULT 'number',
  ValueText TEXT DEFAULT '',
  DefaultValueText TEXT DEFAULT '',
  Unit TEXT DEFAULT '',
  Description TEXT DEFAULT '',
  DisplayOrder INTEGER NOT NULL DEFAULT 0,
  CreatedDate TEXT NOT NULL DEFAULT (datetime('now')),
  LastModifiedDate TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tblCitizenshipConflicts (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  ImportSessionId INTEGER REFERENCES tblImportSessions(Id) ON DELETE SET NULL,
  CitizenshipNumber TEXT DEFAULT '',
  ConflictType TEXT DEFAULT '',
  Resolution TEXT DEFAULT '',
  IsResolved INTEGER NOT NULL DEFAULT 0,
  ResolvedDate TEXT DEFAULT '',
  Notes TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS tblValidationErrors (
  Id INTEGER PRIMARY KEY AUTOINCREMENT,
  ImportSessionId INTEGER REFERENCES tblImportSessions(Id) ON DELETE SET NULL,
  FieldName TEXT DEFAULT '',
  ErrorType TEXT DEFAULT '',
  ErrorMessage TEXT DEFAULT '',
  IsResolved INTEGER NOT NULL DEFAULT 0,
  ResolvedDate TEXT DEFAULT ''
);

-- Indexes for foreign keys & fast transparent lookup
CREATE INDEX IF NOT EXISTS idx_lpp_owners_citizenship ON tblLandOwners(CitizenshipNumber);
CREATE INDEX IF NOT EXISTS idx_lpp_owners_fullname ON tblLandOwners(FullName);
CREATE INDEX IF NOT EXISTS idx_lpp_malpot_owner ON tblMalpotReferences(LandOwnerId);
CREATE INDEX IF NOT EXISTS idx_lpp_baseline_parcel_sheet ON tblBaselineParcels(ParcelNo, MapSheetNo);
CREATE INDEX IF NOT EXISTS idx_lpp_baseline_owner ON tblBaselineParcels(LandOwnerId);
CREATE INDEX IF NOT EXISTS idx_lpp_baseline_malpot ON tblBaselineParcels(MalpotReferenceId);
CREATE INDEX IF NOT EXISTS idx_lpp_baseline_session ON tblBaselineParcels(ImportSessionId);
CREATE INDEX IF NOT EXISTS idx_lpp_coowners_parcel ON tblBaselineParcelCoOwners(BaselineParcelId);
CREATE INDEX IF NOT EXISTS idx_lpp_coowners_owner ON tblBaselineParcelCoOwners(LandOwnerId);
CREATE INDEX IF NOT EXISTS idx_lpp_replotted_numbers ON tblReplottedParcels(SystemGeneratedNumber, DerivedNumber);
CREATE INDEX IF NOT EXISTS idx_lpp_replotted_block ON tblReplottedParcels(BlockId);
CREATE INDEX IF NOT EXISTS idx_lpp_replotted_type ON tblReplottedParcels(PlotTypeId);
CREATE INDEX IF NOT EXISTS idx_lpp_replot_owners_parcel ON tblReplottedParcelOwners(ReplottedParcelId);
CREATE INDEX IF NOT EXISTS idx_lpp_replot_owners_owner ON tblReplottedParcelOwners(LandOwnerId);
CREATE INDEX IF NOT EXISTS idx_lpp_map_baseline ON tblOriginalToReplottedMaps(BaselineParcelId);
CREATE INDEX IF NOT EXISTS idx_lpp_map_replotted ON tblOriginalToReplottedMaps(ReplottedParcelId);
CREATE INDEX IF NOT EXISTS idx_lpp_frontages_baseline ON tblParcelFrontages(BaselineParcelId);
CREATE INDEX IF NOT EXISTS idx_lpp_frontages_replotted ON tblParcelFrontages(ReplottedParcelId);
CREATE INDEX IF NOT EXISTS idx_lpp_frontages_road ON tblParcelFrontages(RoadId);
CREATE INDEX IF NOT EXISTS idx_lpp_contrib_baseline ON tblParcelContributions(BaselineParcelId);
CREATE INDEX IF NOT EXISTS idx_lpp_contrib_cat ON tblParcelContributions(ContributionCategoryId);
CREATE INDEX IF NOT EXISTS idx_lpp_summary_baseline ON tblParcelContributionSummaries(BaselineParcelId);
CREATE INDEX IF NOT EXISTS idx_lpp_summary_replotted ON tblParcelContributionSummaries(ReplottedParcelId);
CREATE INDEX IF NOT EXISTS idx_lpp_buildings_baseline ON tblBuildingInventories(BaselineParcelId);
CREATE INDEX IF NOT EXISTS idx_lpp_clauses_policy ON tblPolicyClauses(PolicySetId);
CREATE INDEX IF NOT EXISTS idx_lpp_params_policy ON tblPolicyParameters(PolicySetId);
CREATE INDEX IF NOT EXISTS idx_lpp_conflicts_session ON tblCitizenshipConflicts(ImportSessionId);
CREATE INDEX IF NOT EXISTS idx_lpp_errors_session ON tblValidationErrors(ImportSessionId);
