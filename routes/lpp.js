const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');
const { getDisplayConfig } = require('../db/database');
const {
  LPP_DB_PATH,
  lppAll,
  lppGet,
  lppRun,
  listLppTables,
  getLppSchemaIntrospection,
  importFromLppSqliteFile,
  exportLppAsJson,
  importLppFromJson,
  resetLppTablesForChunkImport,
  importLppChunk,
  finalizeLppChunkImport
} = require('../db/lpp-database');
const { getArchitectureStatus } = require('../db/firebase-adapter');
const { requireStaff, requireAdmin } = require('./auth');
const NepalArea = require('../public/js/nepal-area');

const router = express.Router();

const LPP_TMP_DIR = path.join(__dirname, '..', 'uploads', 'lpp-tmp');
fs.mkdirSync(LPP_TMP_DIR, { recursive: true });

const lppUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, LPP_TMP_DIR),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '.lpp';
      cb(null, `${Date.now()}_${Math.random().toString(36).slice(2, 8)}${ext}`);
    }
  }),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (['.lpp', '.db', '.sqlite', '.sqlite3'].includes(ext)) return cb(null, true);
    cb(new Error('Only .lpp, .db, .sqlite, or .sqlite3 files are allowed'));
  }
});

function quoteIdent(name) {
  return `"${String(name).replace(/"/g, '""')}"`;
}

function resolveValidTable(rawName) {
  const name = String(rawName || '').trim();
  const validTables = listLppTables();
  return validTables.find((t) => t.toLowerCase() === name.toLowerCase()) || null;
}

function getTableColumns(tableName) {
  return lppAll(`PRAGMA table_info(${quoteIdent(tableName)})`);
}

function getPrimaryKeyColumn(cols) {
  const pk = cols.find((c) => Number(c.pk) === 1);
  return pk ? pk.name : 'Id';
}

function normalizeSqlValue(val) {
  if (val === undefined) return null;
  if (typeof val === 'boolean') return val ? 1 : 0;
  if (val !== null && typeof val === 'object') return JSON.stringify(val);
  return val;
}

function maskCitizenship(raw, shouldMask) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (!shouldMask) return s;
  let visibleLeft = 4;
  const chars = s.split('');
  for (let i = chars.length - 1; i >= 0; i -= 1) {
    if (/[0-9A-Za-z०-९]/.test(chars[i])) {
      if (visibleLeft > 0) {
        visibleLeft -= 1;
      } else {
        chars[i] = '*';
      }
    }
  }
  return chars.join('');
}

// ======================== PUBLIC TRANSPARENCY ENDPOINT ========================
// GET /api/lpp/parcels/transparency?kitta=&sheet=&owner=&plot=&citizenship=
router.get('/parcels/transparency', (req, res) => {
  try {
    const displayConfig = getDisplayConfig();
    if (!displayConfig.show_parcel_lookup) {
      return res.json({ ok: true, enabled: false, displayConfig, dossiers: [] });
    }

    const kitta = NepalArea.toAsciiDigits(String(req.query.kitta || '')).trim();
    const sheet = NepalArea.toAsciiDigits(String(req.query.sheet || '')).trim();
    const owner = String(req.query.owner || '').trim();
    const plot = NepalArea.toAsciiDigits(String(req.query.plot || '')).trim();
    const citizenship = NepalArea.toAsciiDigits(String(req.query.citizenship || '')).trim();

    if (!kitta && !sheet && !owner && !plot && !citizenship) {
      return res.json({ ok: true, enabled: true, displayConfig, dossiers: [] });
    }

    let sql = `
      SELECT DISTINCT bp.*,
        lo.FullName AS OwnerFullName,
        lo.FullNameNe AS OwnerFullNameNe,
        lo.FatherOrSpouseName AS OwnerFatherOrSpouseName,
        lo.CitizenshipNumber AS OwnerCitizenshipNumber,
        lo.PermanentAddress AS OwnerPermanentAddress
      FROM tblBaselineParcels bp
      JOIN tblLandOwners lo ON lo.Id = bp.LandOwnerId
      LEFT JOIN tblOriginalToReplottedMaps m ON m.BaselineParcelId = bp.Id
      LEFT JOIN tblReplottedParcels rp ON rp.Id = m.ReplottedParcelId
      WHERE 1=1
    `;
    const params = [];

    if (kitta) {
      const like = `%${kitta}%`;
      sql += ' AND (bp.ParcelNo LIKE ? OR bp.FullUniqueParcelCode LIKE ?)';
      params.push(like, like);
    }
    if (sheet) {
      sql += ' AND bp.MapSheetNo LIKE ?';
      params.push(`%${sheet}%`);
    }
    if (owner) {
      const like = `%${owner}%`;
      sql += ' AND (lo.FullName LIKE ? OR lo.FullNameNe LIKE ?)';
      params.push(like, like);
    }
    if (plot) {
      const like = `%${plot}%`;
      sql += ' AND (rp.SystemGeneratedNumber LIKE ? OR rp.DerivedNumber LIKE ? OR CAST(rp.BlockSequenceNumber AS TEXT) LIKE ?)';
      params.push(like, like, like);
    }
    if (citizenship) {
      sql += ' AND lo.CitizenshipNumber LIKE ?';
      params.push(`%${citizenship}%`);
    }

    sql += ' ORDER BY bp.ParcelNo ASC, bp.Id ASC LIMIT 30';
    const rows = lppAll(sql, params);

    const showMalpot = displayConfig.transparency_show_malpot !== false;
    const showFrontages = displayConfig.transparency_show_frontages !== false;
    const showContrib = displayConfig.transparency_show_contributions !== false;
    const showCashComp = displayConfig.transparency_show_cash_comp !== false;
    const showReplotted = displayConfig.transparency_show_replotted !== false;
    const showBuildings = displayConfig.transparency_show_buildings !== false;
    const maskCit = displayConfig.transparency_mask_citizenship !== false;

    const dossiers = rows.map((bp) => {
      const malpotReferences = showMalpot
        ? lppAll(
            'SELECT MothNo, PaanaNo FROM tblMalpotReferences WHERE LandOwnerId = ? OR Id = ? ORDER BY Id ASC',
            [bp.LandOwnerId, bp.MalpotReferenceId || -1]
          )
        : null;

      const coOwners = lppAll(
        `SELECT lo.FullName, lo.FullNameNe, co.OwnershipSharePercent
         FROM tblBaselineParcelCoOwners co
         JOIN tblLandOwners lo ON lo.Id = co.LandOwnerId
         WHERE co.BaselineParcelId = ?
         ORDER BY co.Id ASC`,
        [bp.Id]
      );

      const frontages = showFrontages
        ? lppAll(
            `SELECT r.RoadName, r.RoadWidth, f.FacingDirection, f.FrontageLength
             FROM tblParcelFrontages f
             JOIN tblRoads r ON r.Id = f.RoadId
             WHERE f.BaselineParcelId = ?
             ORDER BY f.Id ASC`,
            [bp.Id]
          )
        : null;

      const contributions = showContrib
        ? lppAll(
            `SELECT cc.CategoryName, cc.CategoryNameNe, cc.ContributionType, cc.IsDeduction,
                    pc.RateApplied, pc.ApplicableAreaSqm, pc.ContributionAmountSqm,
                    pc.IsManualOverride, pc.ManualOverrideReason
             FROM tblParcelContributions pc
             JOIN tblContributionCategories cc ON cc.Id = pc.ContributionCategoryId
             WHERE pc.BaselineParcelId = ?
             ORDER BY cc.DisplayOrder ASC, pc.Id ASC`,
            [bp.Id]
          )
        : null;

      const summaryRow = lppGet(
        'SELECT * FROM tblParcelContributionSummaries WHERE BaselineParcelId = ? ORDER BY Id DESC LIMIT 1',
        [bp.Id]
      );
      const summary = summaryRow
        ? {
            OriginalAreaSqm: summaryRow.OriginalAreaSqm,
            EffectiveAreaSqm: summaryRow.EffectiveAreaSqm,
            TotalGeneralContributionSqm: summaryRow.TotalGeneralContributionSqm,
            TotalSpecificContributionSqm: summaryRow.TotalSpecificContributionSqm,
            TotalDeductionSqm: summaryRow.TotalDeductionSqm,
            TotalContributionSqm: summaryRow.TotalContributionSqm,
            TotalContributionPercent: summaryRow.TotalContributionPercent,
            NetReturnableAreaSqm: summaryRow.NetReturnableAreaSqm,
            ReplottedAreaAssignedSqm: summaryRow.ReplottedAreaAssignedSqm,
            AreaDifferenceSqm: summaryRow.AreaDifferenceSqm,
            ...(showCashComp ? { CashCompensationAmount: summaryRow.CashCompensationAmount } : {}),
            IsFinalized: summaryRow.IsFinalized,
            FinalizedDate: summaryRow.FinalizedDate
          }
        : null;

      const replottedPlots = showReplotted
        ? lppAll(
            `SELECT rp.SystemGeneratedNumber, rp.DerivedNumber, rp.BlockSequenceNumber,
                    b.BlockName, b.BlockCode,
                    pt.TypeName AS PlotTypeName, pt.TypeCode AS PlotTypeCode,
                    rp.PlotAreaSqm, m.ContributedAreaSqm,
                    rp.LalpurjaStatus, rp.LalpurjaNo
             FROM tblOriginalToReplottedMaps m
             JOIN tblReplottedParcels rp ON rp.Id = m.ReplottedParcelId
             LEFT JOIN tblBlocks b ON b.Id = rp.BlockId
             LEFT JOIN tblPlotTypes pt ON pt.Id = rp.PlotTypeId
             WHERE m.BaselineParcelId = ?
             ORDER BY rp.Id ASC`,
            [bp.Id]
          )
        : null;

      const buildings = showBuildings
        ? lppAll(
            `SELECT BuildingCode, BuildingName, BuildingUse, ConstructionType, StoreyCount, PlinthAreaSqm, BuildingCondition
             FROM tblBuildingInventories
             WHERE BaselineParcelId = ?
             ORDER BY Id ASC`,
            [bp.Id]
          )
        : null;

      return {
        owner: {
          FullName: bp.OwnerFullName,
          FullNameNe: bp.OwnerFullNameNe,
          FatherOrSpouseName: bp.OwnerFatherOrSpouseName,
          CitizenshipNumberMasked: maskCitizenship(bp.OwnerCitizenshipNumber, maskCit),
          PermanentAddress: bp.OwnerPermanentAddress
        },
        malpotReferences,
        baselineParcel: {
          Id: bp.Id,
          ParcelNo: bp.ParcelNo,
          MapSheetNo: bp.MapSheetNo,
          FullUniqueParcelCode: bp.FullUniqueParcelCode,
          WardNo: bp.WardNo,
          OriginalAreaSqm: bp.OriginalAreaSqm,
          FieldMeasuredAreaSqm: bp.FieldMeasuredAreaSqm,
          EffectiveAreaSqm: bp.EffectiveAreaSqm,
          LandUse: bp.LandUse,
          LandOwnershipType: bp.LandOwnershipType,
          HasTenant: bp.HasTenant,
          TenantName: bp.TenantName,
          Remarks: bp.Remarks
        },
        coOwners,
        frontages,
        contributions,
        summary,
        replottedPlots,
        buildings
      };
    });

    res.json({ ok: true, enabled: true, displayConfig, dossiers });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load parcel transparency dossiers' });
  }
});

// ======================== STAFF / ADMIN ROUTES ========================
// GET /api/lpp/overview
router.get('/overview', requireStaff, (req, res) => {
  try {
    const countOf = (t) => Number((lppGet(`SELECT COUNT(*) AS c FROM ${quoteIdent(t)}`) || {}).c || 0);
    const counts = {
      owners: countOf('tblLandOwners'),
      namedOwners: Number((lppGet(`SELECT COUNT(*) AS c FROM "tblLandOwners" WHERE ("IdentificationMethod" IS NULL OR "IdentificationMethod" != 'AnonymousOwner') AND ("FullName" IS NULL OR "FullName" NOT LIKE 'Anonymous Owner%')`) || {}).c || 0),
      malpotReferences: countOf('tblMalpotReferences'),
      baselineParcels: countOf('tblBaselineParcels'),
      replottedParcels: countOf('tblReplottedParcels'),
      blocks: countOf('tblBlocks'),
      roads: countOf('tblRoads'),
      contributionCategories: countOf('tblContributionCategories'),
      summaries: countOf('tblParcelContributionSummaries'),
      buildings: countOf('tblBuildingInventories'),
      policies: countOf('tblPolicySets'),
      conflicts: Number((lppGet('SELECT COUNT(*) AS c FROM tblCitizenshipConflicts WHERE IsResolved = 0') || {}).c || 0),
      validationErrors: Number((lppGet('SELECT COUNT(*) AS c FROM tblValidationErrors WHERE IsResolved = 0') || {}).c || 0)
    };

    const agg = lppGet(`
      SELECT
        COALESCE(SUM(OriginalAreaSqm), 0) AS originalAreaSqm,
        COALESCE(SUM(EffectiveAreaSqm), 0) AS effectiveAreaSqm,
        COALESCE(SUM(TotalContributionSqm), 0) AS totalContributionSqm,
        COALESCE(SUM(NetReturnableAreaSqm), 0) AS netReturnableAreaSqm,
        COALESCE(SUM(CashCompensationAmount), 0) AS totalCashCompensation
      FROM tblParcelContributionSummaries
    `) || {};

    const round2 = (n) => Math.round(Number(n || 0) * 100) / 100;
    const totals = {
      originalAreaSqm: round2(agg.originalAreaSqm),
      effectiveAreaSqm: round2(agg.effectiveAreaSqm),
      totalContributionSqm: round2(agg.totalContributionSqm),
      netReturnableAreaSqm: round2(agg.netReturnableAreaSqm),
      totalCashCompensation: round2(agg.totalCashCompensation)
    };

    const exists = fs.existsSync(LPP_DB_PATH);
    const sizeBytes = exists ? fs.statSync(LPP_DB_PATH).size : 0;

    res.json({
      ok: true,
      counts,
      totals,
      file: {
        name: path.basename(LPP_DB_PATH),
        sizeBytes,
        exists
      },
      architectureStatus: getArchitectureStatus()
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load .lpp overview' });
  }
});

// GET /api/lpp/architecture-status
router.get('/architecture-status', requireStaff, (req, res) => {
  res.json({ ok: true, ...getArchitectureStatus() });
});

// GET /api/lpp/schema
router.get('/schema', requireStaff, (req, res) => {
  try {
    res.json({ ok: true, ...getLppSchemaIntrospection() });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to introspect .lpp schema' });
  }
});

// GET /api/lpp/owners/:id/dossier (full unmasked admin dossier)
router.get('/owners/:id/dossier', requireStaff, (req, res) => {
  try {
    const ownerId = Number(req.params.id);
    const owner = lppGet('SELECT * FROM tblLandOwners WHERE Id = ?', [ownerId]);
    if (!owner) {
      return res.status(404).json({ ok: false, error: 'Landowner not found' });
    }

    const malpotReferences = lppAll(
      'SELECT * FROM tblMalpotReferences WHERE LandOwnerId = ? ORDER BY Id ASC',
      [ownerId]
    );

    const baselineRows = lppAll(
      'SELECT * FROM tblBaselineParcels WHERE LandOwnerId = ? ORDER BY Id ASC',
      [ownerId]
    );

    const baselineParcels = baselineRows.map((bp) => {
      const coOwners = lppAll(
        `SELECT co.*, lo.FullName, lo.FullNameNe, lo.CitizenshipNumber
         FROM tblBaselineParcelCoOwners co
         JOIN tblLandOwners lo ON lo.Id = co.LandOwnerId
         WHERE co.BaselineParcelId = ?
         ORDER BY co.Id ASC`,
        [bp.Id]
      );
      const frontages = lppAll(
        `SELECT f.*, r.RoadName, r.RoadCode, r.RoadWidth, r.SurfaceType
         FROM tblParcelFrontages f
         JOIN tblRoads r ON r.Id = f.RoadId
         WHERE f.BaselineParcelId = ?
         ORDER BY f.Id ASC`,
        [bp.Id]
      );
      const contributions = lppAll(
        `SELECT pc.*, cc.CategoryName, cc.CategoryNameNe, cc.ContributionType, cc.IsDeduction, cc.RateType
         FROM tblParcelContributions pc
         JOIN tblContributionCategories cc ON cc.Id = pc.ContributionCategoryId
         WHERE pc.BaselineParcelId = ?
         ORDER BY cc.DisplayOrder ASC, pc.Id ASC`,
        [bp.Id]
      );
      const summary = lppGet(
        'SELECT * FROM tblParcelContributionSummaries WHERE BaselineParcelId = ? ORDER BY Id DESC LIMIT 1',
        [bp.Id]
      ) || null;
      const replottedMappings = lppAll(
        `SELECT m.*, rp.SystemGeneratedNumber, rp.DerivedNumber, rp.PlotAreaSqm,
                rp.LalpurjaStatus, rp.LalpurjaNo, b.BlockName, b.BlockCode,
                pt.TypeName AS PlotTypeName, pt.TypeCode AS PlotTypeCode
         FROM tblOriginalToReplottedMaps m
         JOIN tblReplottedParcels rp ON rp.Id = m.ReplottedParcelId
         LEFT JOIN tblBlocks b ON b.Id = rp.BlockId
         LEFT JOIN tblPlotTypes pt ON pt.Id = rp.PlotTypeId
         WHERE m.BaselineParcelId = ?
         ORDER BY rp.Id ASC`,
        [bp.Id]
      );

      return { ...bp, coOwners, frontages, contributions, summary, replottedMappings };
    });

    const replottedParcels = lppAll(
      `SELECT rp.*, rpo.OwnershipSharePercent, b.BlockName, b.BlockCode,
              pt.TypeName AS PlotTypeName, pt.TypeCode AS PlotTypeCode
       FROM tblReplottedParcelOwners rpo
       JOIN tblReplottedParcels rp ON rp.Id = rpo.ReplottedParcelId
       LEFT JOIN tblBlocks b ON b.Id = rp.BlockId
       LEFT JOIN tblPlotTypes pt ON pt.Id = rp.PlotTypeId
       WHERE rpo.LandOwnerId = ?
       ORDER BY rp.Id ASC`,
      [ownerId]
    );

    const baselineIds = baselineRows.map((b) => b.Id);
    let buildings = [];
    if (baselineIds.length > 0) {
      const ph = baselineIds.map(() => '?').join(', ');
      buildings = lppAll(
        `SELECT * FROM tblBuildingInventories WHERE BaselineParcelId IN (${ph}) ORDER BY Id ASC`,
        baselineIds
      );
    }

    res.json({
      ok: true,
      owner,
      malpotReferences,
      baselineParcels,
      replottedParcels,
      buildings
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load owner dossier' });
  }
});

// ======================== GENERIC SCHEMA-ADAPTIVE TABLE CRUD ========================
const TABLE_FILTER_COLUMNS = {
  tblLandOwners: ['IdentificationMethod', 'NeedsManualReview', 'Gender'],
  tblBaselineParcels: ['MapSheetNo', 'WardNo', 'LandUse', 'LandOwnershipType'],
  tblReplottedParcels: ['BlockId', 'PlotTypeId', 'LalpurjaStatus'],
  tblBlocks: ['BlockLandUse'],
  tblRoads: ['RoadWidth', 'RoadStatus', 'SurfaceType'],
  tblContributionCategories: ['ContributionType'],
  tblParcelContributionSummaries: ['IsFinalized']
};

// GET /api/lpp/table/:tableName?q=&limit=&offset=&sortBy=&sortDir=&filters=<json>
router.get('/table/:tableName', requireStaff, (req, res) => {
  try {
    const table = resolveValidTable(req.params.tableName);
    if (!table) return res.status(404).json({ ok: false, error: 'Table not found in .lpp schema' });

    const qIdent = quoteIdent(table);
    const columns = getTableColumns(table);
    const validCols = new Set(columns.map((c) => c.name));
    const pkCol = getPrimaryKeyColumn(columns);

    const q = String(req.query.q || '').trim();
    const limitRaw = Number(req.query.limit);
    const offsetRaw = Number(req.query.offset);
    const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(500, Math.floor(limitRaw)) : 50;
    const offset = Number.isFinite(offsetRaw) && offsetRaw >= 0 ? Math.floor(offsetRaw) : 0;

    const reqSortBy = String(req.query.sortBy || '').trim();
    const sortBy = validCols.has(reqSortBy) ? reqSortBy : pkCol;
    const sortDir = String(req.query.sortDir || 'asc').toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    const whereParts = [];
    const params = [];

    if (q) {
      const qAscii = NepalArea.toAsciiDigits(q);
      const qNepali = NepalArea.toNepaliDigits(q);
      const searchableCols = columns.filter((c) => !/BLOB/i.test(String(c.type || '')));
      if (searchableCols.length) {
        const terms = [q];
        if (qAscii !== q) terms.push(qAscii);
        if (qNepali !== q && qNepali !== qAscii) terms.push(qNepali);
        const orClauses = [];
        for (const c of searchableCols) {
          const cq = quoteIdent(c.name);
          for (const term of terms) {
            orClauses.push(`CAST(${cq} AS TEXT) LIKE ?`);
            params.push(`%${term}%`);
          }
        }
        whereParts.push(`(${orClauses.join(' OR ')})`);
      }
    }

    // Dynamic JSON filters
    if (req.query.filters) {
      let parsedFilters = null;
      try {
        parsedFilters = typeof req.query.filters === 'string'
          ? JSON.parse(req.query.filters)
          : req.query.filters;
      } catch (_) {
        parsedFilters = null;
      }
      if (parsedFilters && typeof parsedFilters === 'object' && !Array.isArray(parsedFilters)) {
        for (const [col, val] of Object.entries(parsedFilters)) {
          if (val === undefined || val === null || val === '') continue;
          const strVal = String(val);
          if (strVal === '__not_anonymous') {
            if (validCols.has('IdentificationMethod') && validCols.has('FullName')) {
              whereParts.push(`(("IdentificationMethod" IS NULL OR "IdentificationMethod" != 'AnonymousOwner') AND ("FullName" IS NULL OR "FullName" NOT LIKE 'Anonymous Owner%'))`);
            } else if (validCols.has('IdentificationMethod')) {
              whereParts.push(`("IdentificationMethod" IS NULL OR "IdentificationMethod" != 'AnonymousOwner')`);
            } else if (validCols.has('FullName')) {
              whereParts.push(`("FullName" IS NULL OR "FullName" NOT LIKE 'Anonymous Owner%')`);
            }
            continue;
          }
          if (strVal === '__anonymous') {
            if (validCols.has('IdentificationMethod') && validCols.has('FullName')) {
              whereParts.push(`("IdentificationMethod" = 'AnonymousOwner' OR "FullName" LIKE 'Anonymous Owner%')`);
            } else if (validCols.has('IdentificationMethod')) {
              whereParts.push(`"IdentificationMethod" = 'AnonymousOwner'`);
            } else if (validCols.has('FullName')) {
              whereParts.push(`"FullName" LIKE 'Anonymous Owner%'`);
            }
            continue;
          }
          if (!validCols.has(col)) continue;
          const cq = quoteIdent(col);
          if (strVal === '__non_empty') {
            whereParts.push(`(${cq} IS NOT NULL AND TRIM(CAST(${cq} AS TEXT)) != '')`);
          } else if (strVal === '__empty') {
            whereParts.push(`(${cq} IS NULL OR TRIM(CAST(${cq} AS TEXT)) = '')`);
          } else {
            whereParts.push(`CAST(${cq} AS TEXT) = ?`);
            params.push(strVal);
          }
        }
      }
    }

    const where = whereParts.length ? ` WHERE ${whereParts.join(' AND ')}` : '';
    const totalRow = lppGet(`SELECT COUNT(*) AS c FROM ${qIdent}${where}`, params);
    const rows = lppAll(
      `SELECT * FROM ${qIdent}${where} ORDER BY ${quoteIdent(sortBy)} ${sortDir} LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const filterOptions = {};
    const candidateCols = (TABLE_FILTER_COLUMNS[table] || []).filter((c) => validCols.has(c));
    for (const col of candidateCols) {
      const cq = quoteIdent(col);
      const distinctRows = lppAll(
        `SELECT DISTINCT CAST(${cq} AS TEXT) AS v FROM ${qIdent} WHERE ${cq} IS NOT NULL AND TRIM(CAST(${cq} AS TEXT)) != '' ORDER BY v ASC LIMIT 60`
      );
      filterOptions[col] = distinctRows.map((r) => r.v);
    }

    res.json({
      ok: true,
      table,
      columns,
      rows,
      total: Number(totalRow ? totalRow.c : 0),
      limit,
      offset,
      filterOptions
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to query .lpp table' });
  }
});

// POST /api/lpp/table/:tableName
router.post('/table/:tableName', requireStaff, (req, res) => {
  try {
    const table = resolveValidTable(req.params.tableName);
    if (!table) return res.status(404).json({ ok: false, error: 'Table not found in .lpp schema' });

    const cols = getTableColumns(table);
    const validCols = new Set(cols.map((c) => c.name));
    const pkCol = getPrimaryKeyColumn(cols);
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    const insertCols = Object.keys(body).filter((k) => validCols.has(k) && !(k === pkCol && (body[k] === '' || body[k] === null || body[k] === undefined)));
    if (!insertCols.length) {
      return res.status(400).json({ ok: false, error: 'No valid columns provided for insert' });
    }

    const qIdent = quoteIdent(table);
    const ph = insertCols.map(() => '?').join(', ');
    const values = insertCols.map((k) => normalizeSqlValue(body[k]));
    const result = lppRun(
      `INSERT INTO ${qIdent} (${insertCols.map(quoteIdent).join(', ')}) VALUES (${ph})`,
      values
    );
    const id = body[pkCol] !== undefined && body[pkCol] !== '' && body[pkCol] !== null
      ? body[pkCol]
      : Number(result.lastInsertRowid);
    const row = lppGet(`SELECT * FROM ${qIdent} WHERE ${quoteIdent(pkCol)} = ?`, [id]);
    res.status(201).json({ ok: true, id, row });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message || 'Failed to insert row' });
  }
});

// PUT /api/lpp/table/:tableName/:id
router.put('/table/:tableName/:id', requireStaff, (req, res) => {
  try {
    const table = resolveValidTable(req.params.tableName);
    if (!table) return res.status(404).json({ ok: false, error: 'Table not found in .lpp schema' });

    const cols = getTableColumns(table);
    const validCols = new Set(cols.map((c) => c.name));
    const pkCol = getPrimaryKeyColumn(cols);
    const qIdent = quoteIdent(table);
    const idParam = req.params.id;

    const existing = lppGet(`SELECT * FROM ${qIdent} WHERE ${quoteIdent(pkCol)} = ?`, [idParam]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Record not found' });

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const updateCols = Object.keys(body).filter((k) => validCols.has(k) && k !== pkCol);
    if (validCols.has('LastModifiedDate') && !updateCols.includes('LastModifiedDate')) {
      updateCols.push('LastModifiedDate');
      body.LastModifiedDate = new Date().toISOString().replace('T', ' ').slice(0, 19);
    }
    if (!updateCols.length) {
      return res.json({ ok: true, row: existing });
    }

    const setClause = updateCols.map((k) => `${quoteIdent(k)} = ?`).join(', ');
    const values = updateCols.map((k) => normalizeSqlValue(body[k]));
    lppRun(`UPDATE ${qIdent} SET ${setClause} WHERE ${quoteIdent(pkCol)} = ?`, [...values, idParam]);
    const row = lppGet(`SELECT * FROM ${qIdent} WHERE ${quoteIdent(pkCol)} = ?`, [idParam]);
    res.json({ ok: true, row });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message || 'Failed to update row' });
  }
});

// DELETE /api/lpp/table/:tableName/:id (Admin only)
router.delete('/table/:tableName/:id', requireAdmin, (req, res) => {
  try {
    const table = resolveValidTable(req.params.tableName);
    if (!table) return res.status(404).json({ ok: false, error: 'Table not found in .lpp schema' });

    const cols = getTableColumns(table);
    const pkCol = getPrimaryKeyColumn(cols);
    const result = lppRun(`DELETE FROM ${quoteIdent(table)} WHERE ${quoteIdent(pkCol)} = ?`, [req.params.id]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Record not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message || 'Failed to delete row' });
  }
});

// ======================== IMPORT / EXPORT (.lpp & JSON) ========================
// POST /api/lpp/import-lpp (Admin only)
router.post('/import-lpp', requireAdmin, lppUpload.any(), (req, res) => {
  const uploaded = req.files && req.files.length > 0 ? req.files[0] : null;
  if (!uploaded) {
    return res.status(400).json({ ok: false, error: 'Please upload a .lpp, .db, or .sqlite file' });
  }
  try {
    const replaceExisting = req.body && req.body.replaceExisting !== undefined
      ? (req.body.replaceExisting === true || req.body.replaceExisting === 'true' || req.body.replaceExisting === '1')
      : true;
    const result = importFromLppSqliteFile(uploaded.path, uploaded.originalname, { replaceExisting });
    res.json(result);
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message || 'Failed to import .lpp file' });
  } finally {
    try { fs.unlinkSync(uploaded.path); } catch (_) {}
  }
});

// GET /api/lpp/export-lpp (Admin only)
router.get('/export-lpp', requireAdmin, (req, res) => {
  if (!fs.existsSync(LPP_DB_PATH)) {
    return res.status(404).json({ ok: false, error: 'Database file data/baireni-project.lpp not found' });
  }
  res.download(LPP_DB_PATH, 'baireni-project.lpp');
});

// GET /api/lpp/export-json
router.get('/export-json', requireStaff, (req, res) => {
  try {
    const bundle = exportLppAsJson();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="baireni-project-lpp.json"');
    res.send(JSON.stringify(bundle, null, 2));
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to export .lpp JSON bundle' });
  }
});

// POST /api/lpp/import-json (Admin only — supports single-shot AND chunked mode)
router.post('/import-json', requireAdmin, (req, res) => {
  try {
    const b = req.body && typeof req.body === 'object' ? req.body : {};
    if (b.action === 'reset') {
      return res.json(resetLppTablesForChunkImport());
    }
    if (b.action === 'chunk') {
      return res.json(importLppChunk(b.table, b.rows));
    }
    if (b.action === 'finalize') {
      return res.json(finalizeLppChunkImport({
        sourceFileName: b.sourceFileName || b.sourceName,
        totalRowsInFile: b.totalRowsInFile,
        totalRowsImported: b.totalRowsImported,
        tablesImported: b.tablesImported
      }));
    }
    const result = importLppFromJson(b, {
      replaceExisting: b.replaceExisting !== false,
      sourceName: b.sourceFileName || b.sourceName || 'admin-json-sync.json'
    });
    res.json(result);
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message || 'Failed to import JSON bundle' });
  }
});

module.exports = router;
