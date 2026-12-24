/* ============================================================================
   Baireni Land Pooling Project — Browser-Side .lpp SQLite WASM Client
   Parses and builds genuine SQLite 3 (.lpp) files directly in the browser via
   sql.js so binary .lpp upload & download work on BOTH Cloudflare Workers D1
   and the local Node/Express server without native server dependencies.
   ============================================================================ */

(function () {
  const SQLJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/';
  const SQLJS_SCRIPT = SQLJS_CDN + 'sql-wasm.js';

  const LPP_TABLE_ORDER = [
    'tblProjectInfo',
    'tblProjectSettings',
    'tblPlotTypes',
    'tblLandOwners',
    'tblMalpotReferences',
    'tblImportSessions',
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

  const SKIP_IMPORT_TABLES = new Set([
    'tblCanvasObjects',
    'tblCanvasLayers',
    'tblBuildingPhotos',
    'tblPolicyAttachments',
    'tblImportedRawRecords'
  ]);

  let sqlInstancePromise = null;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        if (window.initSqlJs) return resolve();
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('Failed to load SQLite WASM engine (sql.js)')), { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Failed to load SQLite WASM engine (sql.js) from CDN. Check internet connection.'));
      document.head.appendChild(s);
    });
  }

  async function ensureSqlJs() {
    if (!sqlInstancePromise) {
      sqlInstancePromise = (async () => {
        if (typeof window.initSqlJs !== 'function') {
          await loadScript(SQLJS_SCRIPT);
        }
        if (typeof window.initSqlJs !== 'function') {
          throw new Error('sql.js did not initialize properly.');
        }
        return window.initSqlJs({
          locateFile: (file) => SQLJS_CDN + file
        });
      })().catch(err => {
        sqlInstancePromise = null;
        throw err;
      });
    }
    return sqlInstancePromise;
  }

  function quoteIdent(name) {
    return `"${String(name || '').replace(/"/g, '""')}"`;
  }

  function hasSqliteHeader(buf) {
    const bytes = new Uint8Array(buf, 0, Math.min(16, buf.byteLength));
    if (bytes.length < 15) return false;
    let ascii = '';
    for (let i = 0; i < 15; i++) ascii += String.fromCharCode(bytes[i]);
    return ascii === 'SQLite format 3';
  }

  function sanitizeValue(v) {
    if (v === undefined || v === null) return null;
    if (v instanceof Uint8Array || ArrayBuffer.isView(v)) return null;
    if (typeof v === 'object') return null;
    return v;
  }

  async function parseLppFile(file, onProgress) {
    const notify = (p) => { if (typeof onProgress === 'function') onProgress(p); };
    if (!file) throw new Error('No .lpp file selected.');

    notify({ stage: 'read', percent: 5, message: `Reading ${file.name}...` });
    const buf = await file.arrayBuffer();
    if (!hasSqliteHeader(buf)) {
      throw new Error('Invalid .lpp file: expected a SQLite 3 database ("SQLite format 3" header).');
    }

    notify({ stage: 'wasm', percent: 12, message: 'Loading SQLite WASM engine (sql.js)...' });
    const SQL = await ensureSqlJs();

    const db = new SQL.Database(new Uint8Array(buf));
    try {
      const tblRes = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'tbl%' ORDER BY name ASC");
      const foundSet = new Set();
      if (tblRes && tblRes[0] && Array.isArray(tblRes[0].values)) {
        tblRes[0].values.forEach(r => {
          const name = String(r[0] || '');
          if (name && !SKIP_IMPORT_TABLES.has(name)) foundSet.add(name);
        });
      }

      const orderedNames = [];
      LPP_TABLE_ORDER.forEach(n => {
        if (foundSet.has(n)) {
          orderedNames.push(n);
          foundSet.delete(n);
        }
      });
      // Append any extra future tbl* tables found in the file
      Array.from(foundSet).sort().forEach(n => orderedNames.push(n));

      const tables = {};
      let totalRows = 0;

      for (const tableName of orderedNames) {
        let rows = [];
        try {
          const qRes = db.exec(`SELECT * FROM ${quoteIdent(tableName)}`);
          if (qRes && qRes[0]) {
            const cols = qRes[0].columns || [];
            rows = (qRes[0].values || []).map(vals => {
              const obj = {};
              for (let i = 0; i < cols.length; i++) {
                obj[cols[i]] = sanitizeValue(vals[i]);
              }
              return obj;
            });
          }
        } catch (_) {
          // Skip virtual / unreadable tables gracefully
          continue;
        }
        tables[tableName] = rows;
        totalRows += rows.length;
      }

      // Defensively null out dangling ImportSessionId references for strict D1 FKs
      const validSessionIds = new Set(
        (tables.tblImportSessions || [])
          .map(r => (r && r.Id !== null && r.Id !== undefined ? String(r.Id) : null))
          .filter(Boolean)
      );
      ['tblBaselineParcels', 'tblCitizenshipConflicts', 'tblValidationErrors'].forEach(tbl => {
        const list = tables[tbl];
        if (!Array.isArray(list)) return;
        list.forEach(row => {
          if (row && row.ImportSessionId !== null && row.ImportSessionId !== undefined && row.ImportSessionId !== '') {
            if (!validSessionIds.has(String(row.ImportSessionId))) {
              row.ImportSessionId = null;
            }
          }
        });
      });

      notify({
        stage: 'parsed',
        percent: 25,
        totalRows,
        message: `Parsed ${orderedNames.length} tables (${totalRows} rows).`
      });

      return { tables, tableNames: orderedNames, totalRows };
    } finally {
      try { db.close(); } catch (_) {}
    }
  }

  async function importLppFileInBrowser(file, onProgress) {
    const notify = (p) => { if (typeof onProgress === 'function') onProgress(p); };
    const { tables, tableNames, totalRows } = await parseLppFile(file, onProgress);

    // Query live target schema so auxiliary Re-Plot tables not in the web schema are skipped cleanly
    let targetTableMap = null;
    try {
      const schemaRes = await window.API.request('/api/lpp/schema');
      if (schemaRes && Array.isArray(schemaRes.tables)) {
        targetTableMap = new Map();
        schemaRes.tables.forEach(t => {
          if (t && t.name) targetTableMap.set(String(t.name).toLowerCase(), t.name);
        });
      }
    } catch (_) {
      targetTableMap = null;
    }

    const syncPlan = [];
    const skippedTables = [];
    let uploadTotalRows = 0;
    for (const srcTable of tableNames) {
      const rows = tables[srcTable] || [];
      if (!rows.length) continue;
      if (targetTableMap) {
        const matched = targetTableMap.get(srcTable.toLowerCase());
        if (!matched) {
          skippedTables.push(srcTable);
          continue;
        }
        syncPlan.push({ srcTable, targetTable: matched, rows });
        uploadTotalRows += rows.length;
      } else {
        syncPlan.push({ srcTable, targetTable: srcTable, rows });
        uploadTotalRows += rows.length;
      }
    }

    notify({ stage: 'reset', percent: 30, totalRows: uploadTotalRows, doneRows: 0, message: 'Preparing target database...' });
    await window.API.request('/api/lpp/import-json', {
      method: 'POST',
      body: { action: 'reset' }
    });

    const CHUNK_SIZE = 80;
    let doneRows = 0;
    let importedTotal = 0;
    let tablesImported = 0;

    for (const { targetTable, rows } of syncPlan) {
      let tableInserted = 0;
      for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
        const chunk = rows.slice(i, i + CHUNK_SIZE);
        const res = await window.API.request('/api/lpp/import-json', {
          method: 'POST',
          body: { action: 'chunk', table: targetTable, rows: chunk }
        });
        if (res && res.skipped) {
          skippedTables.push(targetTable);
          break;
        }
        const inserted = Number(res && res.inserted != null ? res.inserted : chunk.length);
        tableInserted += inserted;
        doneRows += chunk.length;
        importedTotal += inserted;

        const pct = uploadTotalRows > 0 ? Math.min(94, Math.round(30 + (doneRows / uploadTotalRows) * 64)) : 90;
        notify({
          stage: 'chunk',
          table: targetTable,
          doneRows,
          totalRows: uploadTotalRows,
          percent: pct,
          message: `Importing ${targetTable} (${doneRows}/${uploadTotalRows} rows)...`
        });
      }
      if (tableInserted > 0) tablesImported++;
    }

    notify({ stage: 'finalize', percent: 96, doneRows, totalRows: uploadTotalRows, message: 'Finalizing import session...' });
    const finRes = await window.API.request('/api/lpp/import-json', {
      method: 'POST',
      body: {
        action: 'finalize',
        sourceFileName: file.name,
        totalRowsInFile: totalRows,
        totalRowsImported: importedTotal,
        tablesImported
      }
    });

    notify({
      stage: 'done',
      percent: 100,
      doneRows: importedTotal,
      totalRows: uploadTotalRows,
      message: skippedTables.length
        ? `Imported ${importedTotal} rows across ${tablesImported} tables (${skippedTables.length} auxiliary Re-Plot tables skipped).`
        : `Imported ${importedTotal} rows across ${tablesImported} tables.`
    });

    return {
      ok: true,
      tablesImported,
      totalRows: importedTotal,
      skippedTables,
      sessionId: finRes ? finRes.sessionId : null
    };
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function buildCreateTableSql(tblMeta) {
    const cols = Array.isArray(tblMeta.columns) ? tblMeta.columns : [];
    const pkCols = cols.filter(c => Number(c.pk) > 0).sort((a, b) => Number(a.pk) - Number(b.pk));
    const singlePk = pkCols.length === 1 ? pkCols[0].name : null;

    const defs = cols.map(c => {
      const colType = String(c.type || 'TEXT').trim() || 'TEXT';
      const parts = [quoteIdent(c.name), colType];
      if (singlePk && c.name === singlePk) {
        parts.push('PRIMARY KEY');
      } else if (Number(c.notnull) === 1 && !c.pk) {
        parts.push('NOT NULL');
      }
      if (c.dflt_value !== null && c.dflt_value !== undefined) {
        parts.push(`DEFAULT ${c.dflt_value}`);
      }
      return parts.join(' ');
    });
    if (pkCols.length > 1) {
      defs.push(`PRIMARY KEY (${pkCols.map(c => quoteIdent(c.name)).join(', ')})`);
    }
    return `CREATE TABLE IF NOT EXISTS ${quoteIdent(tblMeta.name)} (${defs.join(', ')});`;
  }

  async function downloadLppBinary(onProgress) {
    const notify = (p) => { if (typeof onProgress === 'function') onProgress(p); };
    notify({ stage: 'fetch', percent: 15, message: 'Requesting baireni-project.lpp...' });

    const res = await fetch('/api/lpp/export-lpp', { credentials: 'same-origin' });
    if (res.ok) {
      const blob = await res.blob();
      triggerBlobDownload(blob, 'baireni-project.lpp');
      notify({ stage: 'done', percent: 100, message: 'Downloaded baireni-project.lpp.' });
      return { ok: true, mode: 'direct' };
    }

    if (res.status !== 501) {
      let msg = `Download failed (HTTP ${res.status})`;
      try {
        const errData = await res.json();
        if (errData && errData.error) msg = errData.error;
      } catch (_) {}
      throw new Error(msg);
    }

    // Cloudflare Workers fallback: build genuine SQLite 3 .lpp file in browser via sql.js
    notify({ stage: 'fetch-json', percent: 30, message: 'Fetching schema & JSON data from Cloudflare D1...' });
    const [schemaRes, jsonRes] = await Promise.all([
      window.API.request('/api/lpp/schema'),
      window.API.request('/api/lpp/export-json')
    ]);

    const schemaTables = Array.isArray(schemaRes && schemaRes.tables) ? schemaRes.tables : [];
    const dataTables = (jsonRes && jsonRes.tables && typeof jsonRes.tables === 'object') ? jsonRes.tables : {};

    notify({ stage: 'wasm', percent: 55, message: 'Building SQLite 3 .lpp binary in browser...' });
    const SQL = await ensureSqlJs();
    const db = new SQL.Database();

    try {
      db.run('PRAGMA foreign_keys = OFF;');
      const orderedSchema = [];
      const byName = new Map(schemaTables.map(t => [t.name, t]));
      LPP_TABLE_ORDER.forEach(n => {
        if (byName.has(n)) {
          orderedSchema.push(byName.get(n));
          byName.delete(n);
        }
      });
      byName.forEach(t => orderedSchema.push(t));

      for (const tblMeta of orderedSchema) {
        if (!tblMeta.columns || !tblMeta.columns.length) continue;
        db.run(buildCreateTableSql(tblMeta));

        const rows = Array.isArray(dataTables[tblMeta.name]) ? dataTables[tblMeta.name] : [];
        if (!rows.length) continue;
        const colNames = tblMeta.columns.map(c => c.name);
        const placeholders = colNames.map(() => '?').join(', ');
        const insertSql = `INSERT OR REPLACE INTO ${quoteIdent(tblMeta.name)} (${colNames.map(quoteIdent).join(', ')}) VALUES (${placeholders})`;
        const stmt = db.prepare(insertSql);
        try {
          db.run('BEGIN TRANSACTION;');
          for (const row of rows) {
            const values = colNames.map(cn => sanitizeValue(row ? row[cn] : null));
            stmt.run(values);
          }
          db.run('COMMIT;');
        } catch (err) {
          try { db.run('ROLLBACK;'); } catch (_) {}
          throw err;
        } finally {
          stmt.free();
        }
      }
      db.run('PRAGMA foreign_keys = ON;');

      notify({ stage: 'export', percent: 90, message: 'Saving baireni-project.lpp...' });
      const binary = db.export();
      const blob = new Blob([binary], { type: 'application/octet-stream' });
      triggerBlobDownload(blob, 'baireni-project.lpp');
      notify({ stage: 'done', percent: 100, message: 'Downloaded baireni-project.lpp (built via sql.js).' });
      return { ok: true, mode: 'wasm-build' };
    } finally {
      try { db.close(); } catch (_) {}
    }
  }

  window.LppClient = {
    LPP_TABLE_ORDER,
    ensureSqlJs,
    parseLppFile,
    importLppFileInBrowser,
    downloadLppBinary
  };
})();
