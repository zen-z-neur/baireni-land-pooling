const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = path.join(__dirname, '..', 'data');
const LPP_DB_PATH = path.join(DATA_DIR, 'baireni-project.lpp');
const LPP_SCHEMA_PATH = path.join(__dirname, 'lpp-schema.sql');

// FK-safe insertion order across all 23 relational .lpp tables
const LPP_TABLE_IMPORT_ORDER = [
  'tblProjectInfo',
  'tblProjectSettings',
  'tblPlotTypes',
  'tblImportSessions',
  'tblLandOwners',
  'tblMalpotReferences',
  'tblBlocks',
  'tblRoads',
  'tblBaselineParcels',
  'tblBaselineParcelCoOwners',
  'tblReplottedParcels',
  'tblReplottedParcelOwners',
  'tblOriginalToReplottedMaps',
  'tblParcelFrontages',
  'tblContributionCategories',
  'tblParcelContributions',
  'tblParcelContributionSummaries',
  'tblBuildingInventories',
  'tblPolicySets',
  'tblPolicyClauses',
  'tblPolicyParameters',
  'tblCitizenshipConflicts',
  'tblValidationErrors'
];

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let lppDbInstance = null;

function quoteIdent(name) {
  return `"${String(name).replace(/"/g, '""')}"`;
}

function getLppDb() {
  if (!lppDbInstance) {
    lppDbInstance = new DatabaseSync(LPP_DB_PATH);
    lppDbInstance.exec('PRAGMA foreign_keys = ON;');
    lppDbInstance.exec('PRAGMA journal_mode = WAL;');
    initLppSchema(lppDbInstance);
  }
  return lppDbInstance;
}

function initLppSchema(db) {
  const schemaSql = fs.readFileSync(LPP_SCHEMA_PATH, 'utf8');
  db.exec(schemaSql);
}

function lppAll(sql, params = []) {
  return getLppDb().prepare(sql).all(...params);
}

function lppGet(sql, params = []) {
  return getLppDb().prepare(sql).get(...params);
}

function lppRun(sql, params = []) {
  return getLppDb().prepare(sql).run(...params);
}

function closeLppDb() {
  if (lppDbInstance) {
    lppDbInstance.close();
    lppDbInstance = null;
  }
}

function listLppTables(db) {
  const conn = db || getLppDb();
  return conn
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'tbl%' ORDER BY name ASC")
    .all()
    .map((r) => r.name);
}

function getLppSchemaIntrospection(db) {
  const conn = db || getLppDb();
  const tableNames = listLppTables(conn);
  const tables = tableNames.map((name) => {
    const q = quoteIdent(name);
    const columns = conn.prepare(`PRAGMA table_info(${q})`).all();
    const foreignKeys = conn.prepare(`PRAGMA foreign_key_list(${q})`).all();
    const countRow = conn.prepare(`SELECT COUNT(*) AS c FROM ${q}`).get();
    return {
      name,
      rowCount: Number(countRow ? countRow.c : 0),
      columns: columns.map((c) => ({
        cid: c.cid,
        name: c.name,
        type: c.type || 'TEXT',
        notnull: Number(c.notnull || 0),
        dflt_value: c.dflt_value,
        pk: Number(c.pk || 0)
      })),
      foreignKeys: foreignKeys.map((fk) => ({
        id: fk.id,
        seq: fk.seq,
        table: fk.table,
        from: fk.from,
        to: fk.to
      }))
    };
  });
  return { tables };
}

function orderTablesFkSafe(tableNames) {
  const knownOrder = new Map(LPP_TABLE_IMPORT_ORDER.map((t, i) => [t, i]));
  return [...tableNames].sort((a, b) => {
    const ia = knownOrder.has(a) ? knownOrder.get(a) : 9999;
    const ib = knownOrder.has(b) ? knownOrder.get(b) : 9999;
    if (ia !== ib) return ia - ib;
    return a.localeCompare(b);
  });
}

function isNumericSqlType(sqlType) {
  return /INT|REAL|FLOA|DOUB|NUM|DEC/i.test(String(sqlType || ''));
}

function defaultForNotNull(colInfo) {
  if (isNumericSqlType(colInfo.type)) return 0;
  if (/Date$/i.test(colInfo.name)) {
    return new Date().toISOString().replace('T', ' ').slice(0, 19);
  }
  return '';
}

function prepareRowForInsert(table, rawRow, colsInfo, allowedColNames) {
  const cols = [];
  const values = [];
  for (const colInfo of colsInfo) {
    const colName = colInfo.name;
    if (allowedColNames && !allowedColNames.has(colName)) continue;
    const hasKey = Object.prototype.hasOwnProperty.call(rawRow, colName);
    let rawVal = hasKey ? rawRow[colName] : undefined;

    // Skip BLOBs / TypedArrays / nested non-primitive objects by treating as null
    if (rawVal !== null && rawVal !== undefined) {
      const t = typeof rawVal;
      if (t !== 'string' && t !== 'number' && t !== 'boolean') {
        rawVal = null;
      } else if (t === 'number' && !Number.isFinite(rawVal)) {
        rawVal = null;
      }
    }

    // Defensive fallback for unique/non-empty codes on real Re-Plot .lpp files
    if (table === 'tblBlocks' && colName === 'BlockCode' && (rawVal === null || rawVal === undefined || String(rawVal).trim() === '')) {
      if (rawRow.Id !== undefined && rawRow.Id !== null && rawRow.Id !== '') {
        rawVal = `BLK-${rawRow.Id}`;
      }
    } else if (table === 'tblRoads' && colName === 'RoadCode' && (rawVal === null || rawVal === undefined || String(rawVal).trim() === '')) {
      if (rawRow.Id !== undefined && rawRow.Id !== null && rawRow.Id !== '') {
        rawVal = `RD-${rawRow.Id}`;
      }
    }

    const isMissing = rawVal === null || rawVal === undefined || (rawVal === '' && isNumericSqlType(colInfo.type));
    if (Number(colInfo.notnull) === 1 && isMissing) {
      if (Number(colInfo.pk) === 1) continue;
      if (colInfo.dflt_value !== null && colInfo.dflt_value !== undefined) {
        // Omit column so SQLite uses its declared DEFAULT value
        continue;
      }
      cols.push(colName);
      values.push(defaultForNotNull(colInfo));
      continue;
    }

    if (!hasKey && !(table === 'tblBlocks' && colName === 'BlockCode' && rawVal !== undefined) && !(table === 'tblRoads' && colName === 'RoadCode' && rawVal !== undefined)) {
      continue;
    }

    cols.push(colName);
    values.push(sanitizeChunkValue(rawVal));
  }
  return { cols, values };
}

function normalizeSqlValue(val) {
  if (val === undefined) return null;
  if (typeof val === 'boolean') return val ? 1 : 0;
  if (val !== null && typeof val === 'object') return JSON.stringify(val);
  return val;
}

/**
 * Import matching tbl* tables and intersecting columns from an uploaded .lpp / .db / .sqlite file
 * into data/baireni-project.lpp transactionally in FK-safe order.
 */
function importFromLppSqliteFile(filePath, sourceName = 'uploaded.lpp', options = {}) {
  if (!filePath || !fs.existsSync(filePath)) {
    throw new Error('Source .lpp SQLite file does not exist');
  }
  const srcDb = new DatabaseSync(filePath, { readOnly: true });
  const destDb = getLppDb();
  const replaceExisting = options.replaceExisting !== false;

  try {
    const srcTables = listLppTables(srcDb);
    const destTablesSet = new Set(listLppTables(destDb));
    const matchingTables = orderTablesFkSafe(srcTables.filter((t) => destTablesSet.has(t)));

    let totalRowsInFile = 0;
    let totalRowsImported = 0;
    let tablesImported = 0;
    const details = [];

    destDb.exec('PRAGMA foreign_keys = OFF;');
    try {
      destDb.exec('BEGIN;');

      if (replaceExisting && matchingTables.length > 0) {
        for (const table of [...matchingTables].reverse()) {
          if (table === 'tblImportSessions') continue;
          destDb.exec(`DELETE FROM ${quoteIdent(table)};`);
        }
      }

      for (const table of matchingTables) {
        if (table === 'tblImportSessions') continue;
        const q = quoteIdent(table);
        const srcCols = new Set(srcDb.prepare(`PRAGMA table_info(${q})`).all().map((c) => c.name));
        const destColsInfo = destDb.prepare(`PRAGMA table_info(${q})`).all();
        const sharedCols = destColsInfo.map((c) => c.name).filter((name) => srcCols.has(name));
        if (!sharedCols.length) continue;

        const selectSql = `SELECT ${sharedCols.map(quoteIdent).join(', ')} FROM ${q}`;
        const rows = srcDb.prepare(selectSql).all();
        totalRowsInFile += rows.length;
        if (!rows.length) {
          details.push({ table, rowsImported: 0, columnsMatched: sharedCols.length });
          continue;
        }

        const sharedSet = new Set(sharedCols);
        for (const row of rows) {
          const { cols, values } = prepareRowForInsert(table, row, destColsInfo, sharedSet);
          if (!cols.length) continue;
          const placeholders = cols.map(() => '?').join(', ');
          destDb
            .prepare(`INSERT OR REPLACE INTO ${q} (${cols.map(quoteIdent).join(', ')}) VALUES (${placeholders})`)
            .run(...values);
        }
        totalRowsImported += rows.length;
        tablesImported += 1;
        details.push({ table, rowsImported: rows.length, columnsMatched: sharedCols.length });
      }

      const sessionRes = destDb
        .prepare(
          `INSERT INTO tblImportSessions (SourceFileName, SourceFilePath, TotalRowsInFile, TotalRowsImported, TotalRowsInvalid, IsReplaced, Notes)
           VALUES (?, ?, ?, ?, 0, ?, ?)`
        )
        .run(
          String(sourceName || 'uploaded.lpp'),
          String(path.basename(filePath)),
          totalRowsInFile,
          totalRowsImported,
          replaceExisting ? 1 : 0,
          `Imported ${tablesImported} matching tbl* tables via SQLite .lpp engine`
        );

      destDb.exec('COMMIT;');
      return {
        ok: true,
        tablesImported,
        totalRows: totalRowsImported,
        totalRowsInFile,
        sessionId: Number(sessionRes.lastInsertRowid),
        details
      };
    } catch (err) {
      try { destDb.exec('ROLLBACK;'); } catch (_) {}
      throw err;
    } finally {
      destDb.exec('PRAGMA foreign_keys = ON;');
    }
  } finally {
    srcDb.close();
  }
}

function exportLppAsJson(db) {
  const conn = db || getLppDb();
  const tableNames = orderTablesFkSafe(listLppTables(conn));
  const tables = {};
  for (const name of tableNames) {
    tables[name] = conn.prepare(`SELECT * FROM ${quoteIdent(name)}`).all();
  }
  return {
    format: 'baireni-lpp-json',
    version: 1,
    exportedAt: new Date().toISOString(),
    tables
  };
}

function importLppFromJson(bundle, options = {}) {
  if (!bundle || typeof bundle !== 'object' || !bundle.tables || typeof bundle.tables !== 'object') {
    throw new Error('Invalid .lpp JSON bundle: expected { tables: { ... } }');
  }
  const destDb = getLppDb();
  const replaceExisting = options.replaceExisting !== false;
  const destTablesSet = new Set(listLppTables(destDb));
  const matchingTables = orderTablesFkSafe(
    Object.keys(bundle.tables).filter((t) => destTablesSet.has(t) && Array.isArray(bundle.tables[t]))
  );

  let totalRowsInFile = 0;
  let totalRowsImported = 0;
  let tablesImported = 0;
  const details = [];

  destDb.exec('PRAGMA foreign_keys = OFF;');
  try {
    destDb.exec('BEGIN;');

    if (replaceExisting && matchingTables.length > 0) {
      for (const table of [...matchingTables].reverse()) {
        if (table === 'tblImportSessions') continue;
        destDb.exec(`DELETE FROM ${quoteIdent(table)};`);
      }
    }

    for (const table of matchingTables) {
      if (table === 'tblImportSessions') continue;
      const rows = bundle.tables[table];
      totalRowsInFile += rows.length;
      if (!rows.length) {
        details.push({ table, rowsImported: 0 });
        continue;
      }
      const q = quoteIdent(table);
      const destColsInfo = destDb.prepare(`PRAGMA table_info(${q})`).all();
      let importedHere = 0;
      for (const row of rows) {
        if (!row || typeof row !== 'object') continue;
        const { cols, values } = prepareRowForInsert(table, row, destColsInfo, null);
        if (!cols.length) continue;
        const placeholders = cols.map(() => '?').join(', ');
        destDb
          .prepare(`INSERT OR REPLACE INTO ${q} (${cols.map(quoteIdent).join(', ')}) VALUES (${placeholders})`)
          .run(...values);
        importedHere += 1;
      }
      totalRowsImported += importedHere;
      tablesImported += 1;
      details.push({ table, rowsImported: importedHere });
    }

    const sessionRes = destDb
      .prepare(
        `INSERT INTO tblImportSessions (SourceFileName, SourceFilePath, TotalRowsInFile, TotalRowsImported, TotalRowsInvalid, IsReplaced, Notes)
         VALUES (?, '', ?, ?, 0, ?, ?)`
      )
      .run(
        String(options.sourceName || 'json-sync-bundle.json'),
        totalRowsInFile,
        totalRowsImported,
        replaceExisting ? 1 : 0,
        `Imported ${tablesImported} tables via JSON bundle sync`
      );

    destDb.exec('COMMIT;');
    return {
      ok: true,
      tablesImported,
      totalRows: totalRowsImported,
      sessionId: Number(sessionRes.lastInsertRowid),
      details
    };
  } catch (err) {
    try { destDb.exec('ROLLBACK;'); } catch (_) {}
    throw err;
  } finally {
    destDb.exec('PRAGMA foreign_keys = ON;');
  }
}

function sanitizeChunkValue(val) {
  if (val === undefined || val === null) return null;
  if (typeof val === 'boolean') return val ? 1 : 0;
  if (typeof val === 'number') return Number.isFinite(val) ? val : null;
  if (typeof val === 'string') return val;
  // Skip BLOBs / TypedArrays / nested non-primitive objects
  return null;
}

function resetLppTablesForChunkImport() {
  const destDb = getLppDb();
  const existing = new Set(listLppTables(destDb));
  destDb.exec('PRAGMA foreign_keys = OFF;');
  try {
    destDb.exec('BEGIN;');
    for (const table of [...LPP_TABLE_IMPORT_ORDER].reverse()) {
      if (table === 'tblImportSessions' || !existing.has(table)) continue;
      destDb.exec(`DELETE FROM ${quoteIdent(table)};`);
    }
    destDb.exec('COMMIT;');
  } catch (err) {
    try { destDb.exec('ROLLBACK;'); } catch (_) {}
    throw err;
  } finally {
    destDb.exec('PRAGMA foreign_keys = ON;');
  }
  return { ok: true };
}

function importLppChunk(tableName, rows) {
  const destDb = getLppDb();
  const validTables = listLppTables(destDb);
  const table = validTables.find((t) => t.toLowerCase() === String(tableName || '').trim().toLowerCase());
  if (!table) {
    throw new Error(`Invalid or unknown .lpp table: ${tableName}`);
  }
  if (!Array.isArray(rows)) {
    throw new Error('rows must be an array');
  }
  if (!rows.length) {
    return { ok: true, table, inserted: 0 };
  }

  const q = quoteIdent(table);
  const colsInfo = destDb.prepare(`PRAGMA table_info(${q})`).all();
  let inserted = 0;

  destDb.exec('PRAGMA foreign_keys = OFF;');
  try {
    destDb.exec('BEGIN;');
    for (const row of rows) {
      if (!row || typeof row !== 'object' || Array.isArray(row)) continue;
      const { cols, values } = prepareRowForInsert(table, row, colsInfo, null);
      if (!cols.length) continue;
      const ph = cols.map(() => '?').join(', ');
      destDb
        .prepare(`INSERT OR REPLACE INTO ${q} (${cols.map(quoteIdent).join(', ')}) VALUES (${ph})`)
        .run(...values);
      inserted += 1;
    }
    destDb.exec('COMMIT;');
  } catch (err) {
    try { destDb.exec('ROLLBACK;'); } catch (_) {}
    throw err;
  } finally {
    destDb.exec('PRAGMA foreign_keys = ON;');
  }
  return { ok: true, table, inserted };
}

function finalizeLppChunkImport({ sourceFileName, totalRowsInFile = 0, totalRowsImported = 0, tablesImported = 0 } = {}) {
  const destDb = getLppDb();
  const inFile = Number(totalRowsInFile) || 0;
  const imported = Number(totalRowsImported) || 0;
  const tables = Number(tablesImported) || 0;
  const name = String(sourceFileName || 'browser-chunk-import.lpp').trim() || 'browser-chunk-import.lpp';
  const sessionRes = destDb
    .prepare(
      `INSERT INTO tblImportSessions (SourceFileName, SourceFilePath, TotalRowsInFile, TotalRowsImported, TotalRowsInvalid, IsReplaced, Notes)
       VALUES (?, '', ?, ?, 0, 1, ?)`
    )
    .run(name, inFile, imported, `Chunked import completed: ${tables} tables, ${imported} rows`);
  return {
    ok: true,
    sessionId: Number(sessionRes.lastInsertRowid),
    totalRowsImported: imported,
    tablesImported: tables
  };
}

module.exports = {
  LPP_DB_PATH,
  LPP_TABLE_IMPORT_ORDER,
  getLppDb,
  initLppSchema,
  lppAll,
  lppGet,
  lppRun,
  closeLppDb,
  listLppTables,
  getLppSchemaIntrospection,
  importFromLppSqliteFile,
  exportLppAsJson,
  importLppFromJson,
  resetLppTablesForChunkImport,
  importLppChunk,
  finalizeLppChunkImport
};
