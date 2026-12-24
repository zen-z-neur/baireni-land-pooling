const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const NepalArea = require('../public/js/nepal-area');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'baireni.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

const DEFAULT_DISPLAY_CONFIG = {
  show_area_sqm: true,
  show_area_rapd: true,
  show_area_bkd: false,
  lu_show_percentage: true,
  lu_show_sqm: true,
  lu_show_rapd: true,
  lu_show_bkd: false,
  lu_show_description: true,
  lu_show_plot_count: false,
  show_project_profile: true,
  show_financial_summary: true,
  show_contribution_rules: true,
  show_parcel_lookup: true,
  parcel_show_owner_name: true,
  parcel_show_sabik_kitta: true,
  parcel_show_new_plot: true,
  parcel_show_deduction_pct: true,
  parcel_show_lalpurja_status: true,
  parcel_show_area_sqm: true,
  parcel_show_area_rapd: true,
  parcel_show_area_bkd: false,
  show_mit_highlight: true,
  show_before_after: true,
  show_way_forward: true,
  show_legal_framework: true,
  transparency_show_contributions: true,
  transparency_show_cash_comp: true,
  transparency_show_malpot: true,
  transparency_show_frontages: true,
  transparency_show_replotted: true,
  transparency_show_buildings: true,
  transparency_mask_citizenship: true
};

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let dbInstance = null;

function getDb() {
  if (!dbInstance) {
    dbInstance = new DatabaseSync(DB_PATH);
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    dbInstance.exec('PRAGMA journal_mode = WAL;');
    initSchema(dbInstance);
  }
  return dbInstance;
}

function initSchema(db) {
  const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
  db.exec(schemaSql);
  migrateUsersTable(db);
  migrateDocumentsTable(db);
  migrateLandUseTable(db);
  ensureDefaultDisplayConfig(db);
}

function getTableSql(db, tableName) {
  const row = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(tableName);
  return row ? String(row.sql || '') : '';
}

function migrateUsersTable(db) {
  const tableSql = getTableSql(db, 'users');
  const existingCols = new Set(
    db.prepare('PRAGMA table_info(users)').all().map((col) => col.name)
  );

  // Check if role CHECK constraint excludes 'officer'
  const needsRoleRebuild =
    /CHECK\s*\([^)]*role\s+IN\s*\([^)]*\)/i.test(tableSql) &&
    !/role\s+IN\s*\([^)]*'officer'/i.test(tableSql);

  if (needsRoleRebuild) {
    const colExpr = (name, fallback) => (existingCols.has(name) ? name : fallback);
    db.exec('PRAGMA foreign_keys = OFF;');
    try {
      db.exec('BEGIN;');
      db.exec(`
        CREATE TABLE users_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          phone TEXT DEFAULT '',
          ward_no TEXT DEFAULT '',
          kitta_no TEXT DEFAULT '',
          user_category TEXT DEFAULT 'sthaniya',
          land_kitta_no TEXT DEFAULT '',
          land_area TEXT DEFAULT '',
          land_ward_tole TEXT DEFAULT '',
          lalpurja_no TEXT DEFAULT '',
          land_notes TEXT DEFAULT '',
          role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('admin', 'officer', 'user')),
          is_active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
      `);
      db.exec(`
        INSERT INTO users_new (
          id, name, email, password_hash, phone, ward_no, kitta_no,
          user_category, land_kitta_no, land_area, land_ward_tole, lalpurja_no, land_notes,
          role, is_active, created_at, updated_at
        )
        SELECT
          id, name, email, password_hash,
          ${colExpr('phone', "''")},
          ${colExpr('ward_no', "''")},
          ${colExpr('kitta_no', "''")},
          ${colExpr('user_category', "'sthaniya'")},
          ${colExpr('land_kitta_no', "''")},
          ${colExpr('land_area', "''")},
          ${colExpr('land_ward_tole', "''")},
          ${colExpr('lalpurja_no', "''")},
          ${colExpr('land_notes', "''")},
          role, is_active, created_at, updated_at
        FROM users;
      `);
      db.exec('DROP TABLE users;');
      db.exec('ALTER TABLE users_new RENAME TO users;');
      db.exec('COMMIT;');
    } catch (err) {
      try { db.exec('ROLLBACK;'); } catch (_) {}
      throw err;
    } finally {
      db.exec('PRAGMA foreign_keys = ON;');
    }
  } else {
    const newColumns = [
      { name: 'user_category', def: "TEXT DEFAULT 'sthaniya'" },
      { name: 'land_kitta_no', def: "TEXT DEFAULT ''" },
      { name: 'land_area', def: "TEXT DEFAULT ''" },
      { name: 'land_ward_tole', def: "TEXT DEFAULT ''" },
      { name: 'lalpurja_no', def: "TEXT DEFAULT ''" },
      { name: 'land_notes', def: "TEXT DEFAULT ''" }
    ];
    for (const col of newColumns) {
      if (!existingCols.has(col.name)) {
        db.exec(`ALTER TABLE users ADD COLUMN ${col.name} ${col.def}`);
      }
    }
  }
}

function migrateDocumentsTable(db) {
  const tableSql = getTableSql(db, 'documents');
  const hasCategoryCheck = /CHECK\s*\(\s*category\s+IN\s*\(/i.test(tableSql);
  if (!hasCategoryCheck) return;

  db.exec('PRAGMA foreign_keys = OFF;');
  try {
    db.exec('BEGIN;');
    db.exec(`
      CREATE TABLE documents_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title_ne TEXT NOT NULL,
        title_en TEXT NOT NULL,
        description_ne TEXT DEFAULT '',
        description_en TEXT DEFAULT '',
        category TEXT NOT NULL DEFAULT 'publication',
        category_label_ne TEXT DEFAULT '',
        category_label_en TEXT DEFAULT '',
        file_url TEXT DEFAULT '',
        file_name TEXT DEFAULT '',
        file_size TEXT DEFAULT '',
        mime_type TEXT DEFAULT 'application/pdf',
        icon TEXT DEFAULT 'fas fa-file-pdf',
        is_featured INTEGER NOT NULL DEFAULT 0,
        published_date_bs TEXT DEFAULT '',
        download_count INTEGER NOT NULL DEFAULT 0,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
    db.exec(`
      INSERT INTO documents_new (
        id, title_ne, title_en, description_ne, description_en, category,
        category_label_ne, category_label_en, file_url, file_name, file_size,
        mime_type, icon, is_featured, published_date_bs, download_count, sort_order, created_at
      )
      SELECT
        id, title_ne, title_en, description_ne, description_en, category,
        category_label_ne, category_label_en, file_url, file_name, file_size,
        mime_type, icon, is_featured, published_date_bs, download_count, sort_order, created_at
      FROM documents;
    `);
    db.exec('DROP TABLE documents;');
    db.exec('ALTER TABLE documents_new RENAME TO documents;');
    db.exec('COMMIT;');
  } catch (err) {
    try { db.exec('ROLLBACK;'); } catch (_) {}
    throw err;
  } finally {
    db.exec('PRAGMA foreign_keys = ON;');
  }
}

function migrateLandUseTable(db) {
  const existingCols = new Set(
    db.prepare('PRAGMA table_info(land_use)').all().map((col) => col.name)
  );
  const newColumns = [
    { name: 'area_bkd_ne', def: "TEXT DEFAULT ''" },
    { name: 'area_bkd_en', def: "TEXT DEFAULT ''" },
    { name: 'plot_count', def: 'INTEGER DEFAULT 0' },
    { name: 'is_visible', def: 'INTEGER NOT NULL DEFAULT 1' }
  ];
  for (const col of newColumns) {
    if (!existingCols.has(col.name)) {
      db.exec(`ALTER TABLE land_use ADD COLUMN ${col.name} ${col.def}`);
    }
  }

  // Backfill missing area_bkd_ne / area_bkd_en from area_sqm
  const rows = db.prepare('SELECT id, area_sqm, area_bkd_ne, area_bkd_en FROM land_use').all();
  const updateStmt = db.prepare('UPDATE land_use SET area_bkd_ne = ?, area_bkd_en = ? WHERE id = ?');
  for (const r of rows) {
    if ((!r.area_bkd_en || !r.area_bkd_ne) && r.area_sqm) {
      const sqm = NepalArea.parseSqm(r.area_sqm);
      if (sqm > 0) {
        const bkd = NepalArea.sqmToBkd(sqm);
        updateStmt.run(
          r.area_bkd_ne || `${bkd.ne} बिघा`,
          r.area_bkd_en || `${bkd.en} Bigha`,
          r.id
        );
      }
    }
  }
}

function mergeDisplayConfig(raw) {
  let parsed = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch (_) {
      parsed = {};
    }
  }
  const merged = { ...DEFAULT_DISPLAY_CONFIG };
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    for (const key of Object.keys(DEFAULT_DISPLAY_CONFIG)) {
      if (parsed[key] !== undefined) {
        const v = parsed[key];
        merged[key] = v === true || v === 1 || v === '1' || v === 'true';
      }
    }
  }
  return merged;
}

function ensureDefaultDisplayConfig(db) {
  const existing = db.prepare("SELECT key FROM site_settings WHERE key = 'display_config'").get();
  if (!existing) {
    const json = JSON.stringify(DEFAULT_DISPLAY_CONFIG);
    db.prepare(
      `INSERT INTO site_settings (key, value_ne, value_en, updated_at)
       VALUES ('display_config', ?, ?, datetime('now'))`
    ).run(json, json);
  }
}

function getDisplayConfig(db) {
  const conn = db || getDb();
  const row = conn.prepare("SELECT value_en, value_ne FROM site_settings WHERE key = 'display_config'").get();
  return mergeDisplayConfig(row ? (row.value_en || row.value_ne) : null);
}

function all(sql, params = []) {
  return getDb().prepare(sql).all(...params);
}

function get(sql, params = []) {
  return getDb().prepare(sql).get(...params);
}

function run(sql, params = []) {
  return getDb().prepare(sql).run(...params);
}

function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

module.exports = {
  DB_PATH,
  DEFAULT_DISPLAY_CONFIG,
  mergeDisplayConfig,
  getDisplayConfig,
  getDb,
  initSchema,
  all,
  get,
  run,
  closeDb
};
