const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'baireni.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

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
}

function migrateUsersTable(db) {
  const existingCols = new Set(
    db.prepare('PRAGMA table_info(users)').all().map((col) => col.name)
  );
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
  getDb,
  initSchema,
  all,
  get,
  run,
  closeDb
};
