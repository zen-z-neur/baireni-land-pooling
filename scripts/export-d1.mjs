import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ROOT = path.resolve(__dirname, '..');
const DB_PATH = path.join(ROOT, 'data', 'baireni.db');
const SCHEMA_PATH = path.join(ROOT, 'db', 'schema.sql');
const CF_DIR = path.join(ROOT, 'cf');
const ASSETS_DIR = path.join(CF_DIR, 'assets');

const MIT_DRIVE_VIEW_URL = 'https://drive.google.com/file/d/1tL3GJF7IovAsMk1fvU0R1vSDa1dOyY0_/view';

function hashPbkdf2(password) {
  const salt = crypto.randomBytes(16);
  const iterations = 100000;
  const bits = crypto.pbkdf2Sync(String(password), salt, iterations, 32, 'sha256');
  return `pbkdf2$${iterations}$${salt.toString('hex')}$${bits.toString('hex')}`;
}

function sqlLiteral(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return Number.isFinite(val) ? String(val) : 'NULL';
  return `'${String(val).replace(/'/g, "''")}'`;
}

function copyDirFiltered(src, dest, skipFn) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (skipFn && skipFn(srcPath, entry.name)) continue;
    if (entry.isDirectory()) {
      copyDirFiltered(srcPath, destPath, skipFn);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function main() {
  fs.mkdirSync(CF_DIR, { recursive: true });

  // 1. Build cf/assets (all small assets; exclude >20MB PDFs)
  fs.rmSync(ASSETS_DIR, { recursive: true, force: true });
  fs.mkdirSync(ASSETS_DIR, { recursive: true });

  copyDirFiltered(path.join(ROOT, 'public'), ASSETS_DIR);
  copyDirFiltered(path.join(ROOT, 'images'), path.join(ASSETS_DIR, 'images'));
  copyDirFiltered(path.join(ROOT, 'gallery_photos'), path.join(ASSETS_DIR, 'gallery_photos'));
  copyDirFiltered(path.join(ROOT, 'Documents'), path.join(ASSETS_DIR, 'Documents'), (fullPath) => {
    const stat = fs.statSync(fullPath);
    return stat.isFile() && stat.size > 20 * 1024 * 1024;
  });
  if (fs.existsSync(path.join(ROOT, 'project_doc.pdf'))) {
    fs.copyFileSync(path.join(ROOT, 'project_doc.pdf'), path.join(ASSETS_DIR, 'project_doc.pdf'));
  }

  // 2. Export SQLite schema + data for D1
  const db = new DatabaseSync(DB_PATH, { readOnly: true });
  const schemaRaw = fs.readFileSync(SCHEMA_PATH, 'utf8')
    .replace(/PRAGMA\s+foreign_keys\s*=\s*ON\s*;/gi, '');

  const uploadedFilesSchema = `
CREATE TABLE IF NOT EXISTS uploaded_files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  data_base64 TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);`;

  const statements = [];
  for (const stmt of (schemaRaw + '\n' + uploadedFilesSchema).split(';')) {
    const clean = stmt.trim();
    if (clean) statements.push(clean);
  }

  const tables = [
    'users', 'site_settings', 'core_stats', 'land_use', 'infrastructure',
    'workflow_steps', 'progress_items', 'committees', 'committee_members',
    'notices', 'documents', 'gallery_photos', 'grievances', 'bookmarks'
  ];

  // Clear existing data in reverse dependency order before re-seeding
  for (const t of [...tables].reverse()) {
    statements.push(`DELETE FROM ${t}`);
  }

  for (const table of tables) {
    const rows = db.prepare(`SELECT * FROM ${table}`).all();
    for (const row of rows) {
      const r = { ...row };
      if (table === 'users') {
        if (r.email === 'admin@baireni.gov.np') r.password_hash = hashPbkdf2('Admin@Baireni2083');
        else if (r.email === 'citizen@baireni.gov.np') r.password_hash = hashPbkdf2('Citizen@2083');
      }
      if (table === 'documents' && String(r.file_url || '').includes('Baireni Land Pooling Project')) {
        r.file_url = MIT_DRIVE_VIEW_URL;
      }
      const cols = Object.keys(r);
      const vals = cols.map(c => sqlLiteral(r[c]));
      statements.push(`INSERT INTO ${table} (${cols.join(', ')}) VALUES (${vals.join(', ')})`);
    }
  }

  db.close();

  fs.writeFileSync(path.join(CF_DIR, 'd1-seed.sql'), statements.join(';\n') + ';\n', 'utf8');
  fs.writeFileSync(
    path.join(CF_DIR, 'd1-seed.json'),
    JSON.stringify(statements.map(sql => ({ sql })), null, 2),
    'utf8'
  );

  // Compute total assets size
  let totalBytes = 0;
  let fileCount = 0;
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else {
        totalBytes += fs.statSync(p).size;
        fileCount++;
      }
    }
  };
  walk(ASSETS_DIR);

  console.log(`Exported ${statements.length} SQL statements to cf/d1-seed.sql & cf/d1-seed.json`);
  console.log(`Prepared ${fileCount} static assets in cf/assets (${(totalBytes / (1024 * 1024)).toFixed(2)} MB)`);
}

main();
