/**
 * Cloudflare Worker entrypoint for Baireni Land Pooling Project.
 * Mirrors the Express + SQLite API contract using Cloudflare D1 (env.DB)
 * and serves static assets via Workers Static Assets (env.ASSETS).
 * Large PDFs (e.g. 71.25 MB MIT Final Report) redirect to Google Drive.
 */

const COOKIE_NAME = 'baireni_session';
const SESSION_DAYS = 7;
const MIT_PDF_DRIVE_URL = 'https://drive.google.com/uc?export=download&id=1tL3GJF7IovAsMk1fvU0R1vSDa1dOyY0_';
const MAX_D1_UPLOAD_BYTES = 1500 * 1024; // 1.5 MB limit for D1-stored uploads

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers }
  });
}

function parseCookies(cookieHeader) {
  const map = {};
  if (!cookieHeader) return map;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      map[k] = decodeURIComponent(v);
    }
  }
  return map;
}

function makeCookie(token, maxAgeSec, isHttps) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

const VALID_USER_CATEGORIES = ['landowner', 'janapratinidhi', 'sthaniya', 'technical', 'other'];
const VALID_ROLES = ['admin', 'officer', 'user'];

// Nepal Official Survey Department area conversion constants & helpers
const SQM_PER_ROPANI = 508.737047;
const SQM_PER_BIGHA = 6772.631616;
const SQM_PER_DAM = SQM_PER_ROPANI / 256;
const SQM_PER_DHUR = SQM_PER_BIGHA / 400;
const NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
const ASCII_DIGITS_MAP = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
};

function toNepaliDigits(val) {
  if (val === null || val === undefined) return '';
  return String(val).replace(/[0-9]/g, (d) => NEPALI_DIGITS[Number(d)]);
}

function toAsciiDigits(val) {
  if (val === null || val === undefined) return '';
  return String(val).replace(/[०-९]/g, (ch) => ASCII_DIGITS_MAP[ch] || ch);
}

function parseSqm(val) {
  if (typeof val === 'number') {
    return Number.isFinite(val) && val > 0 ? val : 0;
  }
  if (val === null || val === undefined) return 0;
  const normalized = toAsciiDigits(String(val))
    .replace(/,/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!normalized) return 0;
  const parsed = parseFloat(normalized);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function stripTrailingZeros(num) {
  const rounded = Math.round(num * 100) / 100;
  if (Math.abs(rounded - Math.round(rounded)) < 1e-9) {
    return String(Math.round(rounded));
  }
  return String(rounded);
}

function sqmToRapd(sqm) {
  const n = parseSqm(sqm);
  const totalDam = Math.round(n / SQM_PER_DAM);
  const r = Math.floor(totalDam / 256);
  const remAfterR = totalDam - r * 256;
  const a = Math.floor(remAfterR / 16);
  const remAfterA = remAfterR - a * 16;
  const p = Math.floor(remAfterA / 4);
  const d = remAfterA - p * 4;
  const en = `${r}-${a}-${p}-${d}`;
  return { r, a, p, d, en, ne: toNepaliDigits(en) };
}

function sqmToBkd(sqm) {
  const n = parseSqm(sqm);
  const totalDhur = Math.round((n / SQM_PER_DHUR) * 100) / 100;
  let b = Math.floor(totalDhur / 400);
  const remAfterB = totalDhur - b * 400;
  let k = Math.floor(remAfterB / 20);
  let d = Math.round((remAfterB - k * 20) * 100) / 100;
  if (d >= 20) {
    d = 0;
    k += 1;
  }
  if (k >= 20) {
    k = 0;
    b += 1;
  }
  const en = `${b}-${k}-${stripTrailingZeros(d)}`;
  return { b, k, d, en, ne: toNepaliDigits(en) };
}

const NepalArea = {
  SQM_PER_ROPANI,
  SQM_PER_BIGHA,
  toNepaliDigits,
  toAsciiDigits,
  parseSqm,
  sqmToRapd,
  sqmToBkd
};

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

const CMS_COLLECTIONS = [
  'notices',
  'documents',
  'gallery',
  'grievances',
  'discussions',
  'users_profile'
];

function quoteIdent(name) {
  return `"${String(name).replace(/"/g, '""')}"`;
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

function getCfArchitectureStatus(env) {
  const projectId = String((env && env.FIREBASE_PROJECT_ID) || '').trim();
  const apiKey = String((env && env.FIREBASE_API_KEY) || '').trim();
  const authDomain = String((env && env.FIREBASE_AUTH_DOMAIN) || '').trim();
  const storageBucket = String((env && env.FIREBASE_STORAGE_BUCKET) || '').trim();
  const isConfigured = Boolean(projectId && apiKey);
  return {
    relationalEngine: {
      type: 'cloudflare-d1-lpp',
      file: 'baireni-db (tbl* schema)',
      status: 'active'
    },
    cmsEngine: {
      provider: isConfigured ? 'firebase' : 'sqlite-fallback',
      firebaseConfigured: isConfigured,
      projectId: projectId || null,
      authDomain: authDomain || (projectId ? `${projectId}.firebaseapp.com` : null),
      storageBucket: storageBucket || (projectId ? `${projectId}.appspot.com` : null),
      collections: CMS_COLLECTIONS
    }
  };
}

function orderLppTablesFkSafe(tableNames) {
  const knownOrder = new Map(LPP_TABLE_IMPORT_ORDER.map((t, i) => [t, i]));
  return [...tableNames].sort((a, b) => {
    const ia = knownOrder.has(a) ? knownOrder.get(a) : 9999;
    const ib = knownOrder.has(b) ? knownOrder.get(b) : 9999;
    if (ia !== ib) return ia - ib;
    return a.localeCompare(b);
  });
}

async function listLppTablesD1(db) {
  const rows = await dbAll(
    db,
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'tbl%' ORDER BY name ASC"
  );
  return rows.map((r) => r.name);
}

async function resolveValidLppTableD1(db, rawName) {
  const name = String(rawName || '').trim();
  const validTables = await listLppTablesD1(db);
  return validTables.find((t) => t.toLowerCase() === name.toLowerCase()) || null;
}

async function getLppTableColumnsD1(db, tableName) {
  return dbAll(db, `PRAGMA table_info(${quoteIdent(tableName)})`);
}

function getPrimaryKeyColumn(cols) {
  const pk = cols.find((c) => Number(c.pk) === 1);
  return pk ? pk.name : 'Id';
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

function sanitizeCategory(val, fallback) {
  const clean = String(val || '').trim().replace(/[<>'"]/g, '').slice(0, 60);
  return clean || fallback;
}

function safeJsonParse(str, fallback) {
  try {
    const val = JSON.parse(str);
    return val !== null && val !== undefined ? val : fallback;
  } catch (_) {
    return fallback;
  }
}

function toBoolInt(val, fallback = 0) {
  if (val === undefined || val === null || val === '') return fallback;
  return (val === true || val === 1 || val === '1' || val === 'true') ? 1 : 0;
}

function toSlug(val, prefix) {
  const cleaned = String(val || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || `${prefix}-${Date.now()}`;
}

function normalizeParcelData(b, existing) {
  const base = existing || {};
  const hasNewOrigSqm = b.original_area_sqm !== undefined && b.original_area_sqm !== '';
  const origSqm = hasNewOrigSqm ? NepalArea.parseSqm(b.original_area_sqm) : NepalArea.parseSqm(base.original_area_sqm || 0);
  const dedPct = b.deduction_pct !== undefined && b.deduction_pct !== '' ? Number(b.deduction_pct) : Number(base.deduction_pct || 0);
  const safeDedPct = Number.isFinite(dedPct) ? Math.max(0, Math.min(100, dedPct)) : 0;

  const origRapd = (b.original_area_rapd !== undefined && String(b.original_area_rapd).trim() !== '')
    ? String(b.original_area_rapd).trim()
    : (!hasNewOrigSqm && base.original_area_rapd ? base.original_area_rapd : (origSqm > 0 ? NepalArea.sqmToRapd(origSqm).en : ''));
  const origBkd = (b.original_area_bkd !== undefined && String(b.original_area_bkd).trim() !== '')
    ? String(b.original_area_bkd).trim()
    : (!hasNewOrigSqm && base.original_area_bkd ? base.original_area_bkd : (origSqm > 0 ? NepalArea.sqmToBkd(origSqm).en : ''));

  const hasNewRetSqm = b.returned_area_sqm !== undefined && b.returned_area_sqm !== '';
  let retSqm;
  if (hasNewRetSqm) {
    retSqm = NepalArea.parseSqm(b.returned_area_sqm);
  } else if (hasNewOrigSqm || b.deduction_pct !== undefined || !existing) {
    retSqm = Math.round(origSqm * (1 - safeDedPct / 100) * 100) / 100;
  } else {
    retSqm = NepalArea.parseSqm(base.returned_area_sqm || 0);
  }

  const retRapd = (b.returned_area_rapd !== undefined && String(b.returned_area_rapd).trim() !== '')
    ? String(b.returned_area_rapd).trim()
    : (!hasNewRetSqm && !hasNewOrigSqm && b.deduction_pct === undefined && base.returned_area_rapd
      ? base.returned_area_rapd
      : (retSqm > 0 ? NepalArea.sqmToRapd(retSqm).en : ''));
  const retBkd = (b.returned_area_bkd !== undefined && String(b.returned_area_bkd).trim() !== '')
    ? String(b.returned_area_bkd).trim()
    : (!hasNewRetSqm && !hasNewOrigSqm && b.deduction_pct === undefined && base.returned_area_bkd
      ? base.returned_area_bkd
      : (retSqm > 0 ? NepalArea.sqmToBkd(retSqm).en : ''));

  return {
    sabik_ward: b.sabik_ward !== undefined ? NepalArea.toAsciiDigits(String(b.sabik_ward).trim()) : (base.sabik_ward || '10'),
    sabik_kitta_no: b.sabik_kitta_no !== undefined ? NepalArea.toAsciiDigits(String(b.sabik_kitta_no).trim()) : (base.sabik_kitta_no || ''),
    map_sheet_no: b.map_sheet_no !== undefined ? NepalArea.toAsciiDigits(String(b.map_sheet_no).trim()) : (base.map_sheet_no || ''),
    owner_name_ne: b.owner_name_ne !== undefined ? String(b.owner_name_ne).trim() : (base.owner_name_ne || ''),
    owner_name_en: b.owner_name_en !== undefined ? String(b.owner_name_en).trim() : (base.owner_name_en || ''),
    phone: b.phone !== undefined ? String(b.phone).trim() : (base.phone || ''),
    land_type: b.land_type !== undefined ? sanitizeCategory(b.land_type, 'raikar') : (base.land_type || 'raikar'),
    original_area_sqm: origSqm,
    original_area_rapd: origRapd,
    original_area_bkd: origBkd,
    deduction_pct: safeDedPct,
    returned_area_sqm: retSqm,
    returned_area_rapd: retRapd,
    returned_area_bkd: retBkd,
    new_block_no: b.new_block_no !== undefined ? String(b.new_block_no).trim() : (base.new_block_no || ''),
    new_plot_no: b.new_plot_no !== undefined ? NepalArea.toAsciiDigits(String(b.new_plot_no).trim()) : (base.new_plot_no || ''),
    new_kitta_no: b.new_kitta_no !== undefined ? NepalArea.toAsciiDigits(String(b.new_kitta_no).trim()) : (base.new_kitta_no || ''),
    road_width_m: b.road_width_m !== undefined && b.road_width_m !== '' ? (Number(b.road_width_m) || 0) : Number(base.road_width_m || 0),
    lalpurja_status: b.lalpurja_status !== undefined ? sanitizeCategory(b.lalpurja_status, 'pending') : (base.lalpurja_status || 'pending'),
    lalpurja_no: b.lalpurja_no !== undefined ? String(b.lalpurja_no).trim() : (base.lalpurja_no || ''),
    remarks_ne: b.remarks_ne !== undefined ? String(b.remarks_ne).trim() : (base.remarks_ne || ''),
    remarks_en: b.remarks_en !== undefined ? String(b.remarks_en).trim() : (base.remarks_en || ''),
    is_public_visible: b.is_public_visible !== undefined ? toBoolInt(b.is_public_visible, 1) : (existing ? existing.is_public_visible : 1)
  };
}

function formatCustomSection(s, entriesBySection) {
  return {
    ...s,
    columns: safeJsonParse(s.columns_json, []),
    entries: (entriesBySection[s.id] || []).map((e) => ({
      ...e,
      data: safeJsonParse(e.data_json, {})
    }))
  };
}

function normalizeUserCategory(val) {
  const normalized = String(val || '').trim().toLowerCase();
  return VALID_USER_CATEGORIES.includes(normalized) ? normalized : 'sthaniya';
}

function normalizeDiscussionCategory(raw) {
  const val = String(raw || '').trim().toLowerCase();
  return VALID_USER_CATEGORIES.includes(val) ? val : '';
}

function parsePositiveInt(val) {
  const n = Number(val);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(str)));
  return toHex(buf);
}

async function getLikerKey(request, url, user, bodyFields = {}) {
  if (user && user.id) {
    return `user:${user.id}`;
  }
  const cookies = parseCookies(request.headers.get('Cookie'));
  const rawClientId =
    request.headers.get('x-client-id') ||
    cookies.baireni_client_id ||
    cookies.client_id ||
    (bodyFields && bodyFields.clientId) ||
    url.searchParams.get('clientId') ||
    '';
  const cleanClientId = String(rawClientId).trim().slice(0, 128);
  if (cleanClientId) {
    return `guest:${cleanClientId}`;
  }
  const ip =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for') ||
    'unknown';
  const ipHash = (await sha256Hex(ip)).slice(0, 24);
  return `guest:ip_${ipHash}`;
}

function canUserDelete(user, commentUserId) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (commentUserId != null && Number(user.id) === Number(commentUserId)) return true;
  return false;
}

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    ward_no: row.ward_no || '',
    kitta_no: row.kitta_no || '',
    user_category: row.user_category || 'sthaniya',
    land_kitta_no: row.land_kitta_no || '',
    land_area: row.land_area || '',
    land_ward_tole: row.land_ward_tole || '',
    lalpurja_no: row.lalpurja_no || '',
    land_notes: row.land_notes || '',
    role: row.role,
    is_active: Boolean(row.is_active),
    created_at: row.created_at
  };
}

function toHex(buf) {
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iterations = 100000;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(String(password)),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    key,
    256
  );
  return `pbkdf2$${iterations}$${toHex(salt)}$${toHex(bits)}`;
}

async function verifyPassword(password, stored) {
  if (!stored || !stored.startsWith('pbkdf2$')) return false;
  const [, iterStr, saltHex, hashHex] = stored.split('$');
  const iterations = Number(iterStr);
  if (!iterations || !saltHex || !hashHex) return false;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(String(password)),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: fromHex(saltHex), iterations, hash: 'SHA-256' },
    key,
    256
  );
  return toHex(bits) === hashHex;
}

async function dbAll(db, sql, params = []) {
  const res = await db.prepare(sql).bind(...params).all();
  return res.results || [];
}

async function dbGet(db, sql, params = []) {
  const res = await db.prepare(sql).bind(...params).first();
  return res || null;
}

async function dbRun(db, sql, params = []) {
  const res = await db.prepare(sql).bind(...params).run();
  return {
    lastInsertRowid: res.meta?.last_row_id,
    changes: res.meta?.changes ?? 0
  };
}

async function createSession(db, userId, isHttps) {
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  await dbRun(db, 'INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)', [token, userId, expiresAt]);
  return makeCookie(token, SESSION_DAYS * 24 * 60 * 60, isHttps);
}

async function getSessionUser(request, db) {
  const cookies = parseCookies(request.headers.get('Cookie'));
  const token = cookies[COOKIE_NAME];
  if (!token) return { user: null, token: null, expired: false };
  const row = await dbGet(
    db,
    `SELECT u.*, s.expires_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token = ?`,
    [token]
  );
  if (!row || !row.is_active || new Date(row.expires_at).getTime() < Date.now()) {
    await dbRun(db, 'DELETE FROM sessions WHERE token = ?', [token]);
    return { user: null, token: null, expired: true };
  }
  return { user: sanitizeUser(row), token, expired: false };
}

async function readBody(request) {
  const ct = request.headers.get('Content-Type') || '';
  if (ct.includes('multipart/form-data')) {
    const fd = await request.formData();
    const fields = {};
    let file = null;
    for (const [k, v] of fd.entries()) {
      if (v && typeof v === 'object' && typeof v.arrayBuffer === 'function') {
        if (!file && v.size > 0) file = v;
      } else {
        fields[k] = v;
      }
    }
    return { isMultipart: true, fields, file };
  }
  try {
    const text = await request.text();
    return { isMultipart: false, fields: text ? JSON.parse(text) : {}, file: null };
  } catch {
    return { isMultipart: false, fields: {}, file: null };
  }
}

function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function toBase64(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function fromBase64(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function getDisplayConfig(db) {
  const row = await dbGet(db, "SELECT value_en, value_ne FROM site_settings WHERE key = 'display_config'");
  return mergeDisplayConfig(row ? (row.value_en || row.value_ne) : null);
}

async function getPublicCustomSections(db, targetPage) {
  let sections;
  if (targetPage && targetPage !== 'all') {
    sections = await dbAll(
      db,
      'SELECT * FROM custom_sections WHERE is_visible = 1 AND target_page = ? ORDER BY sort_order ASC, id ASC',
      [String(targetPage).trim()]
    );
  } else {
    sections = await dbAll(db, 'SELECT * FROM custom_sections WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC');
  }
  if (!sections.length) return [];
  const entries = await dbAll(db, 'SELECT * FROM custom_entries WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC');
  const bySection = {};
  for (const e of entries) {
    if (!bySection[e.section_id]) bySection[e.section_id] = [];
    bySection[e.section_id].push(e);
  }
  return sections.map((s) => formatCustomSection(s, bySection));
}

async function getSettingsMap(db) {
  const rows = await dbAll(db, 'SELECT key, value_ne, value_en FROM site_settings');
  const map = {};
  for (const r of rows) map[r.key] = { ne: r.value_ne, en: r.value_en };
  return map;
}

async function getCommitteesWithMembers(db) {
  const committees = await dbAll(db, 'SELECT * FROM committees ORDER BY sort_order ASC, id ASC');
  const members = await dbAll(db, 'SELECT * FROM committee_members ORDER BY sort_order ASC, id ASC');
  const byCommittee = {};
  for (const m of members) {
    if (!byCommittee[m.committee_id]) byCommittee[m.committee_id] = [];
    byCommittee[m.committee_id].push(m);
  }
  return committees.map(c => ({ ...c, members: byCommittee[c.id] || [] }));
}

async function handleApi(request, env, url) {
  const db = env.DB;
  const method = request.method.toUpperCase();
  const path = url.pathname;
  const isHttps = url.protocol === 'https:';

  if (path === '/api/health' && method === 'GET') {
    return json({ ok: true, service: 'baireni-land-pooling', status: 'healthy', runtime: 'cloudflare-workers' });
  }

  const session = await getSessionUser(request, db);
  const user = session.user;

  // ---------------- AUTH ----------------
  if (path === '/api/auth/me' && method === 'GET') {
    const headers = session.expired ? { 'Set-Cookie': makeCookie('', 0, isHttps) } : {};
    return json({ ok: true, user: user || null }, 200, headers);
  }

  if (path === '/api/auth/register' && method === 'POST') {
    const { fields: b } = await readBody(request);
    if (!b.name || !b.email || !b.password) {
      return json({ ok: false, error: 'Name, email, and password are required' }, 400);
    }
    const email = String(b.email).trim().toLowerCase();
    if (String(b.password).length < 6) {
      return json({ ok: false, error: 'Password must be at least 6 characters' }, 400);
    }
    const existing = await dbGet(db, 'SELECT id FROM users WHERE lower(email) = ?', [email]);
    if (existing) return json({ ok: false, error: 'An account with this email already exists' }, 409);
    const validCategory = normalizeUserCategory(b.user_category);
    const cleanLandKitta = String(b.land_kitta_no || '').trim();
    const cleanKitta = String(b.kitta_no || cleanLandKitta || '').trim();
    const hash = await hashPassword(b.password);
    const res = await dbRun(
      db,
      `INSERT INTO users (
        name, email, password_hash, phone, ward_no, kitta_no,
        user_category, land_kitta_no, land_area, land_ward_tole, lalpurja_no, land_notes,
        role, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'user', 1)`,
      [
        String(b.name).trim(), email, hash,
        String(b.phone || '').trim(), String(b.ward_no || '').trim(), cleanKitta,
        validCategory, cleanLandKitta, String(b.land_area || '').trim(),
        String(b.land_ward_tole || '').trim(), String(b.lalpurja_no || '').trim(), String(b.land_notes || '').trim()
      ]
    );
    const newUser = await dbGet(db, 'SELECT * FROM users WHERE id = ?', [res.lastInsertRowid]);
    const cookie = await createSession(db, res.lastInsertRowid, isHttps);
    return json({ ok: true, user: sanitizeUser(newUser) }, 201, { 'Set-Cookie': cookie });
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const { fields: b } = await readBody(request);
    if (!b.email || !b.password) {
      return json({ ok: false, error: 'Email and password are required' }, 400);
    }
    const email = String(b.email).trim().toLowerCase();
    const row = await dbGet(db, 'SELECT * FROM users WHERE lower(email) = ?', [email]);
    if (!row || !(await verifyPassword(b.password, row.password_hash))) {
      return json({ ok: false, error: 'Invalid email or password' }, 401);
    }
    if (!row.is_active) return json({ ok: false, error: 'Account is disabled' }, 403);
    const cookie = await createSession(db, row.id, isHttps);
    return json({ ok: true, user: sanitizeUser(row) }, 200, { 'Set-Cookie': cookie });
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    if (session.token) {
      await dbRun(db, 'DELETE FROM sessions WHERE token = ?', [session.token]);
    }
    return json({ ok: true }, 200, { 'Set-Cookie': makeCookie('', 0, isHttps) });
  }

  if (path === '/api/auth/profile' && method === 'PUT') {
    if (!user) return json({ ok: false, error: 'Authentication required' }, 401);
    const existing = await dbGet(db, 'SELECT * FROM users WHERE id = ?', [user.id]);
    if (!existing) return json({ ok: false, error: 'User not found' }, 404);
    const { fields: b } = await readBody(request);
    const name = b.name !== undefined ? String(b.name).trim() : existing.name;
    if (!name) {
      return json({ ok: false, error: 'Name is required' }, 400);
    }
    const phone = b.phone !== undefined ? String(b.phone).trim() : (existing.phone || '');
    const wardNo = b.ward_no !== undefined ? String(b.ward_no).trim() : (existing.ward_no || '');
    const landKittaNo = b.land_kitta_no !== undefined ? String(b.land_kitta_no).trim() : (existing.land_kitta_no || '');
    const kittaNo = b.kitta_no !== undefined ? String(b.kitta_no).trim() : (existing.kitta_no || landKittaNo);
    const userCategory = b.user_category !== undefined
      ? normalizeUserCategory(b.user_category)
      : (existing.user_category || 'sthaniya');
    const landArea = b.land_area !== undefined ? String(b.land_area).trim() : (existing.land_area || '');
    const landWardTole = b.land_ward_tole !== undefined ? String(b.land_ward_tole).trim() : (existing.land_ward_tole || '');
    const lalpurjaNo = b.lalpurja_no !== undefined ? String(b.lalpurja_no).trim() : (existing.lalpurja_no || '');
    const landNotes = b.land_notes !== undefined ? String(b.land_notes).trim() : (existing.land_notes || '');

    await dbRun(
      db,
      `UPDATE users
       SET name = ?, phone = ?, ward_no = ?, kitta_no = ?,
           user_category = ?, land_kitta_no = ?, land_area = ?,
           land_ward_tole = ?, lalpurja_no = ?, land_notes = ?,
           updated_at = datetime('now')
       WHERE id = ?`,
      [name, phone, wardNo, kittaNo, userCategory, landKittaNo, landArea, landWardTole, lalpurjaNo, landNotes, user.id]
    );
    const updated = await dbGet(db, 'SELECT * FROM users WHERE id = ?', [user.id]);
    return json({ ok: true, user: sanitizeUser(updated) });
  }

  if (path === '/api/auth/password' && method === 'PUT') {
    if (!user) return json({ ok: false, error: 'Authentication required' }, 401);
    const { fields: b } = await readBody(request);
    if (!b.current_password || !b.new_password) {
      return json({ ok: false, error: 'Current and new passwords are required' }, 400);
    }
    if (String(b.new_password).length < 6) {
      return json({ ok: false, error: 'New password must be at least 6 characters' }, 400);
    }
    const row = await dbGet(db, 'SELECT * FROM users WHERE id = ?', [user.id]);
    if (!row || !(await verifyPassword(b.current_password, row.password_hash))) {
      return json({ ok: false, error: 'Current password is incorrect' }, 401);
    }
    const hash = await hashPassword(b.new_password);
    await dbRun(db, `UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`, [hash, user.id]);
    return json({ ok: true });
  }

  // ---------------- PUBLIC ----------------
  if (path === '/api/public/bootstrap' && method === 'GET') {
    const [
      settings, displayConfig, projectProfile, stats, landUse, infrastructure, workflow, progressSummary,
      featuredNotices, tickerNotices, featuredDocuments, featuredGallery, committees, keyContacts,
      financials, contributionRules, customSections
    ] = await Promise.all([
      getSettingsMap(db),
      getDisplayConfig(db),
      dbGet(db, 'SELECT * FROM project_profile WHERE id = 1'),
      dbAll(db, 'SELECT * FROM core_stats ORDER BY sort_order ASC, id ASC'),
      dbAll(db, 'SELECT * FROM land_use WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC'),
      dbAll(db, 'SELECT * FROM infrastructure ORDER BY sort_order ASC, id ASC'),
      dbAll(db, 'SELECT * FROM workflow_steps ORDER BY step_no ASC'),
      dbAll(db, `SELECT * FROM progress_items WHERE item_type = 'summary' ORDER BY sort_order ASC, id ASC`),
      dbAll(db, `SELECT * FROM notices WHERE is_published = 1 ORDER BY is_featured DESC, id ASC LIMIT 6`),
      dbAll(db, `SELECT id, title_ne, title_en, date_bs, tag_ne, tag_en FROM notices WHERE is_published = 1 AND is_ticker = 1 ORDER BY id ASC`),
      dbAll(db, `SELECT * FROM documents WHERE category IN ('report', 'publication', 'map') ORDER BY is_featured DESC, sort_order ASC, id ASC LIMIT 6`),
      dbAll(db, `SELECT * FROM gallery_photos ORDER BY is_featured DESC, sort_order ASC, id ASC LIMIT 8`),
      getCommitteesWithMembers(db),
      dbAll(db, `SELECT * FROM committee_members WHERE is_key_contact = 1 ORDER BY committee_id DESC, sort_order ASC`),
      dbAll(db, 'SELECT * FROM financial_records WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC'),
      dbAll(db, 'SELECT * FROM contribution_rules WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC'),
      getPublicCustomSections(db)
    ]);
    return json({
      ok: true, settings, displayConfig, projectProfile: projectProfile || null,
      stats, landUse, infrastructure, workflow,
      progressSummary, featuredNotices, tickerNotices, featuredDocuments,
      featuredGallery, committees, keyContacts,
      financials, contributionRules, customSections
    });
  }

  if (path === '/api/public/notices' && method === 'GET') {
    const category = url.searchParams.get('category');
    const q = url.searchParams.get('q');
    const limit = Number(url.searchParams.get('limit'));
    let sql = 'SELECT * FROM notices WHERE is_published = 1';
    const params = [];
    if (category && category !== 'all') {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (q && q.trim()) {
      const like = `%${q.trim()}%`;
      sql += ' AND (title_ne LIKE ? OR title_en LIKE ? OR content_ne LIKE ? OR content_en LIKE ?)';
      params.push(like, like, like, like);
    }
    sql += ' ORDER BY is_featured DESC, id DESC';
    if (limit > 0) {
      sql += ' LIMIT ?';
      params.push(limit);
    }
    const notices = await dbAll(db, sql, params);
    return json({ ok: true, notices });
  }

  if (path === '/api/public/documents' && method === 'GET') {
    const category = url.searchParams.get('category');
    const q = url.searchParams.get('q');
    let sql = 'SELECT * FROM documents WHERE 1=1';
    const params = [];
    if (category && category !== 'all') {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (q && q.trim()) {
      const like = `%${q.trim()}%`;
      sql += ' AND (title_ne LIKE ? OR title_en LIKE ? OR description_ne LIKE ? OR description_en LIKE ?)';
      params.push(like, like, like, like);
    }
    sql += ' ORDER BY is_featured DESC, sort_order ASC, id DESC';
    const documents = await dbAll(db, sql, params);
    return json({ ok: true, documents });
  }

  const docDownloadMatch = path.match(/^\/api\/public\/documents\/(\d+)\/download$/);
  if (docDownloadMatch && method === 'POST') {
    const id = Number(docDownloadMatch[1]);
    const doc = await dbGet(db, 'SELECT id, download_count FROM documents WHERE id = ?', [id]);
    if (!doc) return json({ ok: false, error: 'Document not found' }, 404);
    await dbRun(db, 'UPDATE documents SET download_count = download_count + 1 WHERE id = ?', [id]);
    return json({ ok: true, download_count: doc.download_count + 1 });
  }

  if (path === '/api/public/gallery' && method === 'GET') {
    const category = url.searchParams.get('category');
    const limit = Number(url.searchParams.get('limit'));
    let sql = 'SELECT * FROM gallery_photos WHERE 1=1';
    const params = [];
    if (category && category !== 'all') {
      sql += ' AND category = ?';
      params.push(category);
    }
    sql += ' ORDER BY is_featured DESC, sort_order ASC, id DESC';
    if (limit > 0) {
      sql += ' LIMIT ?';
      params.push(limit);
    }
    const photos = await dbAll(db, sql, params);
    return json({ ok: true, photos });
  }

  if (path === '/api/public/committees' && method === 'GET') {
    const committees = await getCommitteesWithMembers(db);
    const keyContacts = await dbAll(db, `SELECT * FROM committee_members WHERE is_key_contact = 1 ORDER BY committee_id DESC, sort_order ASC`);
    return json({ ok: true, committees, keyContacts });
  }

  if (path === '/api/public/progress' && method === 'GET') {
    const items = await dbAll(db, 'SELECT * FROM progress_items ORDER BY sort_order ASC, id ASC');
    return json({
      ok: true,
      summary: items.filter(i => i.item_type === 'summary'),
      indicators: items.filter(i => i.item_type === 'indicator'),
      specs: items.filter(i => i.item_type === 'spec'),
      contracts: items.filter(i => i.item_type === 'contract'),
      milestones: items.filter(i => i.item_type === 'milestone'),
      items
    });
  }

  if (path === '/api/public/parcels/lookup' && method === 'GET') {
    const displayConfig = await getDisplayConfig(db);
    if (!displayConfig.show_parcel_lookup) {
      return json({ ok: true, enabled: false, parcels: [] });
    }
    const kitta = NepalArea.toAsciiDigits(String(url.searchParams.get('kitta') || '')).trim();
    const sheet = NepalArea.toAsciiDigits(String(url.searchParams.get('sheet') || '')).trim();
    const plot = NepalArea.toAsciiDigits(String(url.searchParams.get('plot') || '')).trim();
    const owner = String(url.searchParams.get('owner') || '').trim();
    if (!kitta && !sheet && !plot && !owner) {
      return json({ ok: true, enabled: true, parcels: [] });
    }
    let sql = 'SELECT * FROM land_parcels WHERE is_public_visible = 1';
    const params = [];
    if (kitta) {
      const like = `%${kitta}%`;
      sql += ' AND (sabik_kitta_no LIKE ? OR new_kitta_no LIKE ?)';
      params.push(like, like);
    }
    if (sheet) {
      sql += ' AND map_sheet_no LIKE ?';
      params.push(`%${sheet}%`);
    }
    if (plot) {
      const like = `%${plot}%`;
      sql += ' AND (new_plot_no LIKE ? OR new_block_no LIKE ?)';
      params.push(like, like);
    }
    if (owner) {
      const like = `%${owner}%`;
      sql += ' AND (owner_name_ne LIKE ? OR owner_name_en LIKE ?)';
      params.push(like, like);
    }
    sql += ' ORDER BY sabik_kitta_no ASC, id ASC LIMIT 50';
    const rows = await dbAll(db, sql, params);
    const parcels = rows.map((p) => {
      const out = {
        id: p.id,
        land_type: p.land_type,
        remarks_ne: p.remarks_ne || '',
        remarks_en: p.remarks_en || ''
      };
      if (displayConfig.parcel_show_owner_name) {
        out.owner_name_ne = p.owner_name_ne;
        out.owner_name_en = p.owner_name_en;
      }
      if (displayConfig.parcel_show_sabik_kitta) {
        out.sabik_ward = p.sabik_ward;
        out.sabik_kitta_no = p.sabik_kitta_no;
        out.map_sheet_no = p.map_sheet_no;
      }
      if (displayConfig.parcel_show_new_plot) {
        out.new_block_no = p.new_block_no;
        out.new_plot_no = p.new_plot_no;
        out.new_kitta_no = p.new_kitta_no;
        out.road_width_m = p.road_width_m;
      }
      if (displayConfig.parcel_show_deduction_pct) {
        out.deduction_pct = p.deduction_pct;
      }
      if (displayConfig.parcel_show_lalpurja_status) {
        out.lalpurja_status = p.lalpurja_status;
        out.lalpurja_no = p.lalpurja_no;
      }
      if (displayConfig.parcel_show_area_sqm) {
        out.original_area_sqm = p.original_area_sqm;
        out.returned_area_sqm = p.returned_area_sqm;
      }
      if (displayConfig.parcel_show_area_rapd) {
        out.original_area_rapd = p.original_area_rapd;
        out.returned_area_rapd = p.returned_area_rapd;
      }
      if (displayConfig.parcel_show_area_bkd) {
        out.original_area_bkd = p.original_area_bkd;
        out.returned_area_bkd = p.returned_area_bkd;
      }
      return out;
    });
    return json({ ok: true, enabled: true, parcels });
  }

  if (path === '/api/public/financials' && method === 'GET') {
    const [financials, projectProfile] = await Promise.all([
      dbAll(db, 'SELECT * FROM financial_records WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC'),
      dbGet(db, 'SELECT id, total_cost_npr, municipal_seed_pct, tdf_loan_pct, federal_grant_npr, sales_plots_count FROM project_profile WHERE id = 1')
    ]);
    return json({ ok: true, financials, projectProfile: projectProfile || null });
  }

  if (path === '/api/public/contribution-rules' && method === 'GET') {
    const rules = await dbAll(db, 'SELECT * FROM contribution_rules WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC');
    return json({ ok: true, rules });
  }

  if (path === '/api/public/custom-sections' && method === 'GET') {
    const sections = await getPublicCustomSections(db, url.searchParams.get('page'));
    return json({ ok: true, sections });
  }

  // ---------------- GRIEVANCES ----------------
  if (path === '/api/grievances' && method === 'POST') {
    const { fields: b } = await readBody(request);
    if (!b.full_name || !b.phone || !b.category || !b.subject || !b.message) {
      return json({ ok: false, error: 'full_name, phone, category, subject, and message are required' }, 400);
    }
    const prefix = 'BLP-2083-';
    const last = await dbGet(db, `SELECT ticket_no FROM grievances WHERE ticket_no LIKE ? ORDER BY id DESC LIMIT 1`, [`${prefix}%`]);
    let nextSeq = 1;
    if (last && last.ticket_no) {
      const parts = last.ticket_no.split('-');
      const n = parseInt(parts[parts.length - 1], 10);
      if (!Number.isNaN(n)) nextSeq = n + 1;
    }
    const ticketNo = `${prefix}${String(nextSeq).padStart(4, '0')}`;
    const finalEmail = String(b.email || (user ? user.email : '')).trim();
    const res = await dbRun(
      db,
      `INSERT INTO grievances (ticket_no, user_id, full_name, phone, email, ward_no, kitta_no, category, subject, message, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        ticketNo, user ? user.id : null, String(b.full_name).trim(), String(b.phone).trim(),
        finalEmail, String(b.ward_no || '').trim(), String(b.kitta_no || '').trim(),
        String(b.category).trim(), String(b.subject).trim(), String(b.message).trim()
      ]
    );
    const grievance = await dbGet(db, 'SELECT * FROM grievances WHERE id = ?', [res.lastInsertRowid]);
    return json({ ok: true, grievance }, 201);
  }

  const trackMatch = path.match(/^\/api\/grievances\/track\/([^/]+)$/);
  if (trackMatch && method === 'GET') {
    const ticketNo = decodeURIComponent(trackMatch[1]).trim().toUpperCase();
    const row = await dbGet(db, 'SELECT * FROM grievances WHERE upper(ticket_no) = ?', [ticketNo]);
    if (!row) return json({ ok: false, error: 'Ticket not found' }, 404);
    return json({
      ok: true,
      grievance: {
        id: row.id, ticket_no: row.ticket_no, full_name: row.full_name,
        ward_no: row.ward_no, kitta_no: row.kitta_no, category: row.category,
        subject: row.subject, message: row.message, status: row.status,
        admin_reply: row.admin_reply, replied_at: row.replied_at,
        created_at: row.created_at, updated_at: row.updated_at
      }
    });
  }

  if (path === '/api/grievances/mine' && method === 'GET') {
    if (!user) return json({ ok: false, error: 'Authentication required' }, 401);
    const grievances = await dbAll(
      db,
      `SELECT * FROM grievances WHERE user_id = ? OR (email != '' AND lower(email) = lower(?)) ORDER BY id DESC`,
      [user.id, user.email]
    );
    return json({ ok: true, grievances });
  }

  // ---------------- BOOKMARKS ----------------
  if (path.startsWith('/api/bookmarks')) {
    if (!user) return json({ ok: false, error: 'Authentication required' }, 401);
    const VALID = new Set(['notice', 'document', 'gallery']);

    if (path === '/api/bookmarks' && method === 'GET') {
      const rows = await dbAll(db, 'SELECT * FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC, id DESC', [user.id]);
      const bookmarks = await Promise.all(rows.map(async b => {
        let item = null;
        if (b.item_type === 'notice') {
          item = await dbGet(db, 'SELECT id, title_ne, title_en, summary_ne, summary_en, category, tag_ne, tag_en, date_bs FROM notices WHERE id = ?', [b.item_id]);
        } else if (b.item_type === 'document') {
          item = await dbGet(db, 'SELECT id, title_ne, title_en, description_ne, description_en, category, file_url, file_size, icon FROM documents WHERE id = ?', [b.item_id]);
        } else if (b.item_type === 'gallery') {
          item = await dbGet(db, 'SELECT id, title_ne, title_en, image_url, category FROM gallery_photos WHERE id = ?', [b.item_id]);
        }
        return { id: b.id, item_type: b.item_type, item_id: b.item_id, created_at: b.created_at, item: item || null };
      }));
      return json({ ok: true, bookmarks });
    }

    if (path === '/api/bookmarks' && method === 'POST') {
      const { fields: b } = await readBody(request);
      if (!VALID.has(b.item_type) || !Number(b.item_id)) {
        return json({ ok: false, error: 'Valid item_type and item_id are required' }, 400);
      }
      const idNum = Number(b.item_id);
      await dbRun(db, 'INSERT OR IGNORE INTO bookmarks (user_id, item_type, item_id) VALUES (?, ?, ?)', [user.id, b.item_type, idNum]);
      const bookmark = await dbGet(db, 'SELECT * FROM bookmarks WHERE user_id = ? AND item_type = ? AND item_id = ?', [user.id, b.item_type, idNum]);
      return json({ ok: true, bookmark }, 201);
    }

    const delBm = path.match(/^\/api\/bookmarks\/([^/]+)\/(\d+)$/);
    if (delBm && method === 'DELETE') {
      if (!VALID.has(delBm[1])) return json({ ok: false, error: 'Invalid bookmark parameters' }, 400);
      await dbRun(db, 'DELETE FROM bookmarks WHERE user_id = ? AND item_type = ? AND item_id = ?', [user.id, delBm[1], Number(delBm[2])]);
      return json({ ok: true });
    }
  }

  // ---------------- ADMIN / STAFF ----------------
  if (path.startsWith('/api/admin')) {
    if (!user) return json({ ok: false, error: 'Authentication required' }, 401);
    if (user.role !== 'admin' && user.role !== 'officer') {
      return json({ ok: false, error: 'Staff access required' }, 403);
    }
    const isAdmin = user.role === 'admin';

    if (path === '/api/admin/overview' && method === 'GET') {
      const [
        notices, docs, gallery, gTot, gPen, gRev, gRes, users, comm, mem, prog,
        parcels, landUse, infra, financials, customSections, profileRow,
        recentGrievances, recentNotices
      ] = await Promise.all([
        dbGet(db, 'SELECT COUNT(*) AS c FROM notices'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM documents'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM gallery_photos'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM grievances'),
        dbGet(db, `SELECT COUNT(*) AS c FROM grievances WHERE status = 'pending'`),
        dbGet(db, `SELECT COUNT(*) AS c FROM grievances WHERE status = 'in_review'`),
        dbGet(db, `SELECT COUNT(*) AS c FROM grievances WHERE status IN ('resolved', 'closed')`),
        dbGet(db, 'SELECT COUNT(*) AS c FROM users'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM committees'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM committee_members'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM progress_items'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM land_parcels'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM land_use'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM infrastructure'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM financial_records'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM custom_sections'),
        dbGet(db, 'SELECT total_cost_npr FROM project_profile WHERE id = 1'),
        dbAll(db, 'SELECT * FROM grievances ORDER BY id DESC LIMIT 5'),
        dbAll(db, 'SELECT * FROM notices ORDER BY id DESC LIMIT 5')
      ]);
      return json({
        ok: true,
        counts: {
          notices: notices.c, documents: docs.c, gallery: gallery.c,
          grievances_total: gTot.c, grievances_pending: gPen.c, grievances_in_review: gRev.c, grievances_resolved: gRes.c,
          users: users.c, committees: comm.c, committee_members: mem.c, progress_items: prog.c,
          parcels: parcels.c, land_use: landUse.c, infrastructure: infra.c,
          financials: financials.c, custom_sections: customSections.c,
          total_cost_npr: profileRow ? Number(profileRow.total_cost_npr || 0) : 0
        },
        recentGrievances,
        recentNotices
      });
    }

    // Notices
    if (path === '/api/admin/notices' && method === 'GET') {
      return json({ ok: true, notices: await dbAll(db, 'SELECT * FROM notices ORDER BY id DESC') });
    }
    if (path === '/api/admin/notices' && method === 'POST') {
      const { fields: b } = await readBody(request);
      if (!b.title_ne && !b.title_en) return json({ ok: false, error: 'title_ne or title_en is required' }, 400);
      const titleNe = String(b.title_ne || b.title_en).trim();
      const titleEn = String(b.title_en || b.title_ne).trim();
      const contentNe = String(b.content_ne || b.content_en || '').trim();
      const contentEn = String(b.content_en || b.content_ne || '').trim();
      const res = await dbRun(
        db,
        `INSERT INTO notices (title_ne, title_en, summary_ne, summary_en, content_ne, content_en, note_ne, note_en, category, tag_ne, tag_en, date_bs, date_ad, location_ne, location_en, image_url, is_featured, is_ticker, is_published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          titleNe, titleEn, String(b.summary_ne || contentNe.slice(0, 180)), String(b.summary_en || contentEn.slice(0, 180)),
          contentNe, contentEn, String(b.note_ne || ''), String(b.note_en || ''), String(b.category || 'notice'),
          String(b.tag_ne || 'सार्वजनिक सूचना'), String(b.tag_en || 'Public Notice'),
          String(b.date_bs || b.published_date || ''), String(b.date_ad || new Date().toISOString().slice(0, 10)),
          String(b.location_ne || 'बैरेनी, व्यास-१०'), String(b.location_en || 'Baireni, Vyas-10'),
          String(b.image_url || ''), b.is_featured ? 1 : 0, b.is_ticker ? 1 : 0, b.is_published === undefined ? 1 : (b.is_published ? 1 : 0)
        ]
      );
      return json({ ok: true, notice: await dbGet(db, 'SELECT * FROM notices WHERE id = ?', [res.lastInsertRowid]) }, 201);
    }
    const noticeIdMatch = path.match(/^\/api\/admin\/notices\/(\d+)$/);
    if (noticeIdMatch) {
      const id = Number(noticeIdMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM notices WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Notice not found' }, 404);
        const { fields: b } = await readBody(request);
        await dbRun(
          db,
          `UPDATE notices SET title_ne=?, title_en=?, summary_ne=?, summary_en=?, content_ne=?, content_en=?, note_ne=?, note_en=?, category=?, tag_ne=?, tag_en=?, date_bs=?, date_ad=?, location_ne=?, location_en=?, image_url=?, is_featured=?, is_ticker=?, is_published=?, updated_at=datetime('now') WHERE id=?`,
          [
            b.title_ne ?? ex.title_ne, b.title_en ?? ex.title_en, b.summary_ne ?? ex.summary_ne, b.summary_en ?? ex.summary_en,
            b.content_ne ?? ex.content_ne, b.content_en ?? ex.content_en, b.note_ne ?? ex.note_ne, b.note_en ?? ex.note_en,
            b.category ?? ex.category, b.tag_ne ?? ex.tag_ne, b.tag_en ?? ex.tag_en,
            b.date_bs ?? (b.published_date ?? ex.date_bs), b.date_ad ?? ex.date_ad,
            b.location_ne ?? ex.location_ne, b.location_en ?? ex.location_en, b.image_url ?? ex.image_url,
            b.is_featured !== undefined ? (b.is_featured ? 1 : 0) : ex.is_featured,
            b.is_ticker !== undefined ? (b.is_ticker ? 1 : 0) : ex.is_ticker,
            b.is_published !== undefined ? (b.is_published ? 1 : 0) : ex.is_published, id
          ]
        );
        return json({ ok: true, notice: await dbGet(db, 'SELECT * FROM notices WHERE id = ?', [id]) });
      }
      if (method === 'DELETE') {
        const r = await dbRun(db, 'DELETE FROM notices WHERE id = ?', [id]);
        if (!r.changes) return json({ ok: false, error: 'Notice not found' }, 404);
        await dbRun(db, `DELETE FROM bookmarks WHERE item_type = 'notice' AND item_id = ?`, [id]);
        return json({ ok: true });
      }
    }

    // Documents
    if (path === '/api/admin/documents' && method === 'GET') {
      return json({ ok: true, documents: await dbAll(db, 'SELECT * FROM documents ORDER BY sort_order ASC, id DESC') });
    }
    if (path === '/api/admin/documents' && method === 'POST') {
      const { fields: b, file } = await readBody(request);
      if (!b.title_ne && !b.title_en) return json({ ok: false, error: 'title_ne or title_en is required' }, 400);
      let fileUrl = String(b.file_url || '');
      let fileName = String(b.file_name || '');
      let fileSize = String(b.file_size || '');
      let mimeType = String(b.mime_type || 'application/pdf');
      if (file) {
        if (file.size > MAX_D1_UPLOAD_BYTES) {
          return json({ ok: false, error: 'Files over 1.5 MB should be uploaded to Google Drive and linked via URL.' }, 400);
        }
        const buf = await file.arrayBuffer();
        const up = await dbRun(
          db,
          'INSERT INTO uploaded_files (filename, mime_type, size_bytes, data_base64) VALUES (?, ?, ?, ?)',
          [file.name || 'document', file.type || 'application/octet-stream', file.size, toBase64(buf)]
        );
        fileUrl = `/uploads/d1/${up.lastInsertRowid}`;
        fileName = file.name || 'document';
        fileSize = formatFileSize(file.size);
        mimeType = file.type || 'application/pdf';
      }
      const cat = sanitizeCategory(b.category, 'publication');
      const res = await dbRun(
        db,
        `INSERT INTO documents (title_ne, title_en, description_ne, description_en, category, category_label_ne, category_label_en, file_url, file_name, file_size, mime_type, icon, is_featured, published_date_bs, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          String(b.title_ne || b.title_en).trim(), String(b.title_en || b.title_ne).trim(),
          String(b.description_ne || b.description_en || ''), String(b.description_en || b.description_ne || ''),
          cat, String(b.category_label_ne || ''), String(b.category_label_en || ''),
          fileUrl, fileName, fileSize, mimeType, String(b.icon || 'fas fa-file-pdf'),
          toBoolInt(b.is_featured, 0),
          String(b.published_date_bs || b.published_date || ''), Number(b.sort_order || 50)
        ]
      );
      return json({ ok: true, document: await dbGet(db, 'SELECT * FROM documents WHERE id = ?', [res.lastInsertRowid]) }, 201);
    }
    const docIdMatch = path.match(/^\/api\/admin\/documents\/(\d+)$/);
    if (docIdMatch) {
      const id = Number(docIdMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM documents WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Document not found' }, 404);
        const { fields: b, file } = await readBody(request);
        let fileUrl = b.file_url ?? ex.file_url;
        let fileName = b.file_name ?? ex.file_name;
        let fileSize = b.file_size ?? ex.file_size;
        let mimeType = b.mime_type ?? ex.mime_type;
        if (file) {
          if (file.size > MAX_D1_UPLOAD_BYTES) {
            return json({ ok: false, error: 'Files over 1.5 MB should be uploaded to Google Drive and linked via URL.' }, 400);
          }
          const buf = await file.arrayBuffer();
          const up = await dbRun(
            db,
            'INSERT INTO uploaded_files (filename, mime_type, size_bytes, data_base64) VALUES (?, ?, ?, ?)',
            [file.name || 'document', file.type || 'application/octet-stream', file.size, toBase64(buf)]
          );
          fileUrl = `/uploads/d1/${up.lastInsertRowid}`;
          fileName = file.name || 'document';
          fileSize = formatFileSize(file.size);
          mimeType = file.type || ex.mime_type;
        }
        const cat = b.category !== undefined && String(b.category).trim() !== ''
          ? sanitizeCategory(b.category, ex.category)
          : ex.category;
        await dbRun(
          db,
          `UPDATE documents SET title_ne=?, title_en=?, description_ne=?, description_en=?, category=?, category_label_ne=?, category_label_en=?, file_url=?, file_name=?, file_size=?, mime_type=?, icon=?, is_featured=?, published_date_bs=?, sort_order=? WHERE id=?`,
          [
            b.title_ne ?? ex.title_ne, b.title_en ?? ex.title_en, b.description_ne ?? ex.description_ne, b.description_en ?? ex.description_en,
            cat, b.category_label_ne ?? ex.category_label_ne, b.category_label_en ?? ex.category_label_en,
            fileUrl, fileName, fileSize, mimeType, b.icon ?? ex.icon,
            b.is_featured !== undefined ? toBoolInt(b.is_featured, ex.is_featured) : ex.is_featured,
            b.published_date_bs ?? (b.published_date ?? ex.published_date_bs),
            b.sort_order !== undefined ? Number(b.sort_order) : ex.sort_order, id
          ]
        );
        return json({ ok: true, document: await dbGet(db, 'SELECT * FROM documents WHERE id = ?', [id]) });
      }
      if (method === 'DELETE') {
        const r = await dbRun(db, 'DELETE FROM documents WHERE id = ?', [id]);
        if (!r.changes) return json({ ok: false, error: 'Document not found' }, 404);
        await dbRun(db, `DELETE FROM bookmarks WHERE item_type = 'document' AND item_id = ?`, [id]);
        return json({ ok: true });
      }
    }

    // Gallery
    if (path === '/api/admin/gallery' && method === 'GET') {
      return json({ ok: true, photos: await dbAll(db, 'SELECT * FROM gallery_photos ORDER BY sort_order ASC, id DESC') });
    }
    if (path === '/api/admin/gallery' && method === 'POST') {
      const { fields: b, file } = await readBody(request);
      let imageUrl = String(b.image_url || '');
      let filename = String(b.filename || 'photo.jpg');
      if (file) {
        if (file.size > MAX_D1_UPLOAD_BYTES) {
          return json({ ok: false, error: 'Images over 1.5 MB should be compressed or linked via URL.' }, 400);
        }
        const buf = await file.arrayBuffer();
        const up = await dbRun(
          db,
          'INSERT INTO uploaded_files (filename, mime_type, size_bytes, data_base64) VALUES (?, ?, ?, ?)',
          [file.name || 'photo.jpg', file.type || 'image/jpeg', file.size, toBase64(buf)]
        );
        imageUrl = `/uploads/d1/${up.lastInsertRowid}`;
        filename = file.name || 'photo.jpg';
      }
      if (!imageUrl) return json({ ok: false, error: 'Image file or image_url is required' }, 400);
      const res = await dbRun(
        db,
        `INSERT INTO gallery_photos (title_ne, title_en, caption_ne, caption_en, category, image_url, filename, is_featured, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          String(b.title_ne || b.title_en || ''), String(b.title_en || b.title_ne || ''),
          String(b.caption_ne || b.caption_en || ''), String(b.caption_en || b.caption_ne || ''),
          sanitizeCategory(b.category, 'site'), imageUrl, filename,
          toBoolInt(b.is_featured, 0), Number(b.sort_order || 100)
        ]
      );
      return json({ ok: true, photo: await dbGet(db, 'SELECT * FROM gallery_photos WHERE id = ?', [res.lastInsertRowid]) }, 201);
    }
    const galIdMatch = path.match(/^\/api\/admin\/gallery\/(\d+)$/);
    if (galIdMatch) {
      const id = Number(galIdMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM gallery_photos WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Photo not found' }, 404);
        const { fields: b } = await readBody(request);
        await dbRun(
          db,
          `UPDATE gallery_photos SET title_ne=?, title_en=?, caption_ne=?, caption_en=?, category=?, is_featured=?, sort_order=? WHERE id=?`,
          [
            b.title_ne ?? ex.title_ne, b.title_en ?? ex.title_en, b.caption_ne ?? ex.caption_ne, b.caption_en ?? ex.caption_en,
            b.category !== undefined ? sanitizeCategory(b.category, ex.category) : ex.category,
            b.is_featured !== undefined ? toBoolInt(b.is_featured, ex.is_featured) : ex.is_featured,
            b.sort_order !== undefined ? Number(b.sort_order) : ex.sort_order, id
          ]
        );
        return json({ ok: true, photo: await dbGet(db, 'SELECT * FROM gallery_photos WHERE id = ?', [id]) });
      }
      if (method === 'DELETE') {
        const r = await dbRun(db, 'DELETE FROM gallery_photos WHERE id = ?', [id]);
        if (!r.changes) return json({ ok: false, error: 'Photo not found' }, 404);
        await dbRun(db, `DELETE FROM bookmarks WHERE item_type = 'gallery' AND item_id = ?`, [id]);
        return json({ ok: true });
      }
    }

    // Core Stats
    if (path === '/api/admin/stats' && method === 'GET') {
      return json({ ok: true, stats: await dbAll(db, 'SELECT * FROM core_stats ORDER BY sort_order ASC, id ASC') });
    }
    if (path === '/api/admin/stats' && method === 'POST') {
      const { fields: b } = await readBody(request);
      const key = String(b.stat_key || `stat_${Date.now()}`).trim();
      const res = await dbRun(
        db,
        `INSERT INTO core_stats (stat_key, value_num, value_display_ne, value_display_en, label_ne, label_en, sublabel_ne, sublabel_en, icon, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          key, Number(b.value_num || 0),
          String(b.value_display_ne || b.value_num || ''), String(b.value_display_en || b.value_num || ''),
          String(b.label_ne || b.label_en || ''), String(b.label_en || b.label_ne || ''),
          String(b.sublabel_ne || ''), String(b.sublabel_en || ''),
          String(b.icon || 'fas fa-chart-area'), Number(b.sort_order || 10)
        ]
      );
      return json({ ok: true, stat: await dbGet(db, 'SELECT * FROM core_stats WHERE id = ?', [res.lastInsertRowid]) }, 201);
    }
    const statIdMatch = path.match(/^\/api\/admin\/stats\/(\d+)$/);
    if (statIdMatch) {
      const id = Number(statIdMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM core_stats WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Stat not found' }, 404);
        const { fields: b } = await readBody(request);
        await dbRun(
          db,
          `UPDATE core_stats SET value_num=?, value_display_ne=?, value_display_en=?, label_ne=?, label_en=?, sublabel_ne=?, sublabel_en=?, icon=?, sort_order=? WHERE id=?`,
          [
            b.value_num !== undefined ? Number(b.value_num) : ex.value_num,
            b.value_display_ne ?? ex.value_display_ne, b.value_display_en ?? ex.value_display_en,
            b.label_ne ?? ex.label_ne, b.label_en ?? ex.label_en,
            b.sublabel_ne ?? ex.sublabel_ne, b.sublabel_en ?? ex.sublabel_en,
            b.icon ?? ex.icon, b.sort_order !== undefined ? Number(b.sort_order) : ex.sort_order, id
          ]
        );
        return json({ ok: true, stat: await dbGet(db, 'SELECT * FROM core_stats WHERE id = ?', [id]) });
      }
      if (method === 'DELETE') {
        const r = await dbRun(db, 'DELETE FROM core_stats WHERE id = ?', [id]);
        if (!r.changes) return json({ ok: false, error: 'Stat not found' }, 404);
        return json({ ok: true });
      }
    }

    // Land Use
    if (path === '/api/admin/land-use' && method === 'GET') {
      return json({ ok: true, landUse: await dbAll(db, 'SELECT * FROM land_use ORDER BY sort_order ASC, id ASC') });
    }
    if (path === '/api/admin/land-use' && method === 'POST') {
      const { fields: b } = await readBody(request);
      const catNe = String(b.category_ne || b.category_en || '').trim();
      const catEn = String(b.category_en || b.category_ne || '').trim();
      if (!catNe && !catEn) return json({ ok: false, error: 'Category name is required' }, 400);
      const maxRow = await dbGet(db, 'SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM land_use');
      const sortOrder = b.sort_order !== undefined && b.sort_order !== '' ? Number(b.sort_order) : Number(maxRow?.max_sort || 0) + 1;
      const areaSqmStr = String(b.area_sqm || '0').trim();
      const sqmNum = NepalArea.parseSqm(areaSqmStr);
      const autoRapd = sqmNum > 0 ? NepalArea.sqmToRapd(sqmNum) : null;
      const autoBkd = sqmNum > 0 ? NepalArea.sqmToBkd(sqmNum) : null;
      const rapdNe = String(b.area_ropani_ne || b.area_ropani_en || (autoRapd ? `${autoRapd.ne} रोपनी` : '')).trim();
      const rapdEn = String(b.area_ropani_en || b.area_ropani_ne || (autoRapd ? `${autoRapd.en} Ropani` : '')).trim();
      const bkdNe = String(b.area_bkd_ne || (autoBkd ? `${autoBkd.ne} बिघा` : '')).trim();
      const bkdEn = String(b.area_bkd_en || (autoBkd ? `${autoBkd.en} Bigha` : '')).trim();
      const res = await dbRun(
        db,
        `INSERT INTO land_use (category_ne, category_en, percentage, area_sqm, area_ropani_ne, area_ropani_en, area_bkd_ne, area_bkd_en, plot_count, is_visible, description_ne, description_en, color, icon, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          catNe, catEn, Number(b.percentage || 0), areaSqmStr,
          rapdNe, rapdEn, bkdNe, bkdEn,
          Number(b.plot_count || 0),
          b.is_visible !== undefined ? toBoolInt(b.is_visible, 1) : 1,
          String(b.description_ne || '').trim(), String(b.description_en || '').trim(),
          String(b.color || '#1a5276').trim(), String(b.icon || 'fas fa-layer-group').trim(),
          sortOrder
        ]
      );
      return json({ ok: true, landUse: await dbGet(db, 'SELECT * FROM land_use WHERE id = ?', [res.lastInsertRowid]) }, 201);
    }
    const luMatch = path.match(/^\/api\/admin\/land-use\/(\d+)$/);
    if (luMatch) {
      const id = Number(luMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM land_use WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Land use item not found' }, 404);
        const { fields: b } = await readBody(request);
        const areaSqmStr = b.area_sqm !== undefined ? String(b.area_sqm).trim() : ex.area_sqm;
        const sqmChanged = b.area_sqm !== undefined && areaSqmStr !== ex.area_sqm;
        const sqmNum = NepalArea.parseSqm(areaSqmStr);
        const autoRapd = sqmNum > 0 ? NepalArea.sqmToRapd(sqmNum) : null;
        const autoBkd = sqmNum > 0 ? NepalArea.sqmToBkd(sqmNum) : null;
        const rapdNe = b.area_ropani_ne !== undefined
          ? String(b.area_ropani_ne).trim()
          : (sqmChanged && autoRapd ? `${autoRapd.ne} रोपनी` : ex.area_ropani_ne);
        const rapdEn = b.area_ropani_en !== undefined
          ? String(b.area_ropani_en).trim()
          : (sqmChanged && autoRapd ? `${autoRapd.en} Ropani` : ex.area_ropani_en);
        const bkdNe = (b.area_bkd_ne !== undefined && String(b.area_bkd_ne).trim() !== '')
          ? String(b.area_bkd_ne).trim()
          : ((sqmChanged || !ex.area_bkd_ne) && autoBkd ? `${autoBkd.ne} बिघा` : (ex.area_bkd_ne || ''));
        const bkdEn = (b.area_bkd_en !== undefined && String(b.area_bkd_en).trim() !== '')
          ? String(b.area_bkd_en).trim()
          : ((sqmChanged || !ex.area_bkd_en) && autoBkd ? `${autoBkd.en} Bigha` : (ex.area_bkd_en || ''));
        await dbRun(
          db,
          `UPDATE land_use SET category_ne=?, category_en=?, percentage=?, area_sqm=?, area_ropani_ne=?, area_ropani_en=?, area_bkd_ne=?, area_bkd_en=?, plot_count=?, is_visible=?, description_ne=?, description_en=?, color=?, icon=?, sort_order=? WHERE id=?`,
          [
            b.category_ne ?? ex.category_ne, b.category_en ?? ex.category_en,
            b.percentage !== undefined ? Number(b.percentage) : ex.percentage,
            areaSqmStr, rapdNe, rapdEn, bkdNe, bkdEn,
            b.plot_count !== undefined ? Number(b.plot_count || 0) : Number(ex.plot_count || 0),
            b.is_visible !== undefined ? toBoolInt(b.is_visible, ex.is_visible) : (ex.is_visible ?? 1),
            b.description_ne ?? ex.description_ne, b.description_en ?? ex.description_en,
            b.color ?? ex.color, b.icon ?? ex.icon, b.sort_order !== undefined ? Number(b.sort_order) : ex.sort_order, id
          ]
        );
        return json({ ok: true, landUse: await dbGet(db, 'SELECT * FROM land_use WHERE id = ?', [id]) });
      }
      if (method === 'DELETE') {
        const r = await dbRun(db, 'DELETE FROM land_use WHERE id = ?', [id]);
        if (!r.changes) return json({ ok: false, error: 'Land use item not found' }, 404);
        return json({ ok: true });
      }
    }

    // Infrastructure
    if (path === '/api/admin/infrastructure' && method === 'GET') {
      return json({ ok: true, infrastructure: await dbAll(db, 'SELECT * FROM infrastructure ORDER BY sort_order ASC, id ASC') });
    }
    if (path === '/api/admin/infrastructure' && method === 'POST') {
      const { fields: b } = await readBody(request);
      const titleNe = String(b.title_ne || b.title_en || '').trim();
      const titleEn = String(b.title_en || b.title_ne || '').trim();
      if (!titleNe && !titleEn) return json({ ok: false, error: 'title_ne or title_en is required' }, 400);
      const maxRow = await dbGet(db, 'SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM infrastructure');
      const sortOrder = b.sort_order !== undefined && b.sort_order !== '' ? Number(b.sort_order) : Number(maxRow?.max_sort || 0) + 1;
      const res = await dbRun(
        db,
        `INSERT INTO infrastructure (title_ne, title_en, badge_ne, badge_en, description_ne, description_en, footer_ne, footer_en, specs_ne, specs_en, quantity_ne, quantity_en, status_ne, status_en, icon, accent_color, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          titleNe, titleEn, String(b.badge_ne || ''), String(b.badge_en || ''),
          String(b.description_ne || b.description_en || ''), String(b.description_en || b.description_ne || ''),
          String(b.footer_ne || ''), String(b.footer_en || ''), String(b.specs_ne || ''), String(b.specs_en || ''),
          String(b.quantity_ne || ''), String(b.quantity_en || ''), String(b.status_ne || ''), String(b.status_en || ''),
          String(b.icon || 'fas fa-road'), String(b.accent_color || '#2563eb'), sortOrder
        ]
      );
      return json({ ok: true, item: await dbGet(db, 'SELECT * FROM infrastructure WHERE id = ?', [res.lastInsertRowid]) }, 201);
    }
    const infraMatch = path.match(/^\/api\/admin\/infrastructure\/(\d+)$/);
    if (infraMatch) {
      const id = Number(infraMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM infrastructure WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Infrastructure item not found' }, 404);
        const { fields: b } = await readBody(request);
        await dbRun(
          db,
          `UPDATE infrastructure SET title_ne=?, title_en=?, badge_ne=?, badge_en=?, description_ne=?, description_en=?, footer_ne=?, footer_en=?, specs_ne=?, specs_en=?, quantity_ne=?, quantity_en=?, status_ne=?, status_en=?, icon=?, accent_color=?, sort_order=? WHERE id=?`,
          [
            b.title_ne ?? ex.title_ne, b.title_en ?? ex.title_en, b.badge_ne ?? ex.badge_ne, b.badge_en ?? ex.badge_en,
            b.description_ne ?? ex.description_ne, b.description_en ?? ex.description_en, b.footer_ne ?? ex.footer_ne, b.footer_en ?? ex.footer_en,
            b.specs_ne ?? ex.specs_ne, b.specs_en ?? ex.specs_en, b.quantity_ne ?? ex.quantity_ne, b.quantity_en ?? ex.quantity_en,
            b.status_ne ?? ex.status_ne, b.status_en ?? ex.status_en, b.icon ?? ex.icon, b.accent_color ?? ex.accent_color,
            b.sort_order !== undefined ? Number(b.sort_order) : ex.sort_order, id
          ]
        );
        return json({ ok: true, item: await dbGet(db, 'SELECT * FROM infrastructure WHERE id = ?', [id]) });
      }
      if (method === 'DELETE') {
        const r = await dbRun(db, 'DELETE FROM infrastructure WHERE id = ?', [id]);
        if (!r.changes) return json({ ok: false, error: 'Infrastructure item not found' }, 404);
        return json({ ok: true });
      }
    }

    // Workflow
    if (path === '/api/admin/workflow' && method === 'GET') {
      return json({ ok: true, workflow: await dbAll(db, 'SELECT * FROM workflow_steps ORDER BY step_no ASC') });
    }
    if (path === '/api/admin/workflow' && method === 'POST') {
      const { fields: b } = await readBody(request);
      const titleNe = String(b.title_ne || b.title_en || '').trim();
      const titleEn = String(b.title_en || b.title_ne || '').trim();
      if (!titleNe && !titleEn) return json({ ok: false, error: 'title_ne or title_en is required' }, 400);
      const maxRow = await dbGet(db, 'SELECT COALESCE(MAX(step_no), 0) AS max_step FROM workflow_steps');
      const stepNo = b.step_no !== undefined && b.step_no !== '' ? Number(b.step_no) : Number(maxRow?.max_step || 0) + 1;
      if (await dbGet(db, 'SELECT id FROM workflow_steps WHERE step_no = ?', [stepNo])) {
        return json({ ok: false, error: `Workflow step #${stepNo} already exists` }, 409);
      }
      const status = b.status && ['completed', 'active', 'upcoming'].includes(b.status) ? b.status : 'upcoming';
      const res = await dbRun(
        db,
        `INSERT INTO workflow_steps (step_no, title_ne, title_en, description_ne, description_en, status) VALUES (?, ?, ?, ?, ?, ?)`,
        [stepNo, titleNe, titleEn, String(b.description_ne || b.description_en || ''), String(b.description_en || b.description_ne || ''), status]
      );
      return json({ ok: true, step: await dbGet(db, 'SELECT * FROM workflow_steps WHERE id = ?', [res.lastInsertRowid]) }, 201);
    }
    const wfMatch = path.match(/^\/api\/admin\/workflow\/(\d+)$/);
    if (wfMatch) {
      const id = Number(wfMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM workflow_steps WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Workflow step not found' }, 404);
        const { fields: b } = await readBody(request);
        const status = ['completed', 'active', 'upcoming'].includes(b.status) ? b.status : ex.status;
        const stepNo = b.step_no !== undefined && b.step_no !== '' ? Number(b.step_no) : ex.step_no;
        if (stepNo !== ex.step_no && await dbGet(db, 'SELECT id FROM workflow_steps WHERE step_no = ? AND id != ?', [stepNo, id])) {
          return json({ ok: false, error: `Workflow step #${stepNo} already exists` }, 409);
        }
        await dbRun(
          db,
          `UPDATE workflow_steps SET step_no=?, title_ne=?, title_en=?, description_ne=?, description_en=?, status=? WHERE id=?`,
          [stepNo, b.title_ne ?? ex.title_ne, b.title_en ?? ex.title_en, b.description_ne ?? ex.description_ne, b.description_en ?? ex.description_en, status, id]
        );
        return json({ ok: true, step: await dbGet(db, 'SELECT * FROM workflow_steps WHERE id = ?', [id]) });
      }
      if (method === 'DELETE') {
        const r = await dbRun(db, 'DELETE FROM workflow_steps WHERE id = ?', [id]);
        if (!r.changes) return json({ ok: false, error: 'Workflow step not found' }, 404);
        return json({ ok: true });
      }
    }

    // Progress
    if (path === '/api/admin/progress' && method === 'GET') {
      return json({ ok: true, items: await dbAll(db, 'SELECT * FROM progress_items ORDER BY sort_order ASC, id ASC') });
    }
    if (path === '/api/admin/progress' && method === 'POST') {
      const { fields: b } = await readBody(request);
      if (!b.title_ne && !b.title_en) return json({ ok: false, error: 'title_ne or title_en is required' }, 400);
      const type = ['summary', 'indicator', 'spec', 'contract', 'milestone'].includes(b.item_type) ? b.item_type : 'indicator';
      const res = await dbRun(
        db,
        `INSERT INTO progress_items (item_type, title_ne, title_en, subtitle_ne, subtitle_en, description_ne, description_en, percentage, status_ne, status_en, status_code, contractor_ne, contractor_en, address_ne, address_en, tender_date_bs, contract_date_bs, date_bs, date_ad, quantity_ne, quantity_en, color, icon, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          type, String(b.title_ne || b.title_en).trim(), String(b.title_en || b.title_ne).trim(),
          String(b.subtitle_ne || ''), String(b.subtitle_en || ''), String(b.description_ne || ''), String(b.description_en || ''),
          Number(b.percentage || 0), String(b.status_ne || ''), String(b.status_en || ''), String(b.status_code || 'ongoing'),
          String(b.contractor_ne || ''), String(b.contractor_en || ''), String(b.address_ne || ''), String(b.address_en || ''),
          String(b.tender_date_bs || ''), String(b.contract_date_bs || ''), String(b.date_bs || ''), String(b.date_ad || ''),
          String(b.quantity_ne || ''), String(b.quantity_en || ''), String(b.color || '#3498db'), String(b.icon || 'fas fa-tasks'), Number(b.sort_order || 0)
        ]
      );
      return json({ ok: true, item: await dbGet(db, 'SELECT * FROM progress_items WHERE id = ?', [res.lastInsertRowid]) }, 201);
    }
    const progMatch = path.match(/^\/api\/admin\/progress\/(\d+)$/);
    if (progMatch) {
      const id = Number(progMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM progress_items WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Progress item not found' }, 404);
        const { fields: b } = await readBody(request);
        await dbRun(
          db,
          `UPDATE progress_items SET item_type=?, title_ne=?, title_en=?, subtitle_ne=?, subtitle_en=?, description_ne=?, description_en=?, percentage=?, status_ne=?, status_en=?, status_code=?, contractor_ne=?, contractor_en=?, address_ne=?, address_en=?, tender_date_bs=?, contract_date_bs=?, date_bs=?, date_ad=?, quantity_ne=?, quantity_en=?, color=?, icon=?, sort_order=? WHERE id=?`,
          [
            b.item_type ?? ex.item_type, b.title_ne ?? ex.title_ne, b.title_en ?? ex.title_en,
            b.subtitle_ne ?? ex.subtitle_ne, b.subtitle_en ?? ex.subtitle_en, b.description_ne ?? ex.description_ne, b.description_en ?? ex.description_en,
            b.percentage !== undefined ? Number(b.percentage) : ex.percentage,
            b.status_ne ?? ex.status_ne, b.status_en ?? ex.status_en, b.status_code ?? ex.status_code,
            b.contractor_ne ?? ex.contractor_ne, b.contractor_en ?? ex.contractor_en, b.address_ne ?? ex.address_ne, b.address_en ?? ex.address_en,
            b.tender_date_bs ?? ex.tender_date_bs, b.contract_date_bs ?? ex.contract_date_bs, b.date_bs ?? ex.date_bs, b.date_ad ?? ex.date_ad,
            b.quantity_ne ?? ex.quantity_ne, b.quantity_en ?? ex.quantity_en, b.color ?? ex.color, b.icon ?? ex.icon,
            b.sort_order !== undefined ? Number(b.sort_order) : ex.sort_order, id
          ]
        );
        return json({ ok: true, item: await dbGet(db, 'SELECT * FROM progress_items WHERE id = ?', [id]) });
      }
      if (method === 'DELETE') {
        const r = await dbRun(db, 'DELETE FROM progress_items WHERE id = ?', [id]);
        if (!r.changes) return json({ ok: false, error: 'Progress item not found' }, 404);
        return json({ ok: true });
      }
    }

    // Committees
    if (path === '/api/admin/committees' && method === 'GET') {
      return json({ ok: true, committees: await getCommitteesWithMembers(db) });
    }
    if (path === '/api/admin/committees' && method === 'POST') {
      const { fields: b } = await readBody(request);
      const nameNe = String(b.name_ne || b.name_en || '').trim();
      const nameEn = String(b.name_en || b.name_ne || '').trim();
      if (!nameNe && !nameEn) return json({ ok: false, error: 'name_ne or name_en is required' }, 400);
      let slug = toSlug(b.slug || nameEn || nameNe, 'committee');
      if (await dbGet(db, 'SELECT id FROM committees WHERE slug = ?', [slug])) {
        slug = `${slug}-${Date.now()}`;
      }
      const maxRow = await dbGet(db, 'SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM committees');
      const sortOrder = b.sort_order !== undefined && b.sort_order !== '' ? Number(b.sort_order) : Number(maxRow?.max_sort || 0) + 1;
      const res = await dbRun(
        db,
        `INSERT INTO committees (slug, name_ne, name_en, description_ne, description_en, summary_role_ne, summary_role_en, note_ne, note_en, icon, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          slug, nameNe, nameEn,
          String(b.description_ne || ''), String(b.description_en || ''),
          String(b.summary_role_ne || ''), String(b.summary_role_en || ''),
          String(b.note_ne || ''), String(b.note_en || ''),
          String(b.icon || 'fas fa-users'), sortOrder
        ]
      );
      const committee = await dbGet(db, 'SELECT * FROM committees WHERE id = ?', [res.lastInsertRowid]);
      return json({ ok: true, committee: { ...committee, members: [] } }, 201);
    }
    const commMatch = path.match(/^\/api\/admin\/committees\/(\d+)$/);
    if (commMatch) {
      const id = Number(commMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM committees WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Committee not found' }, 404);
        const { fields: b } = await readBody(request);
        await dbRun(
          db,
          `UPDATE committees SET name_ne=?, name_en=?, description_ne=?, description_en=?, summary_role_ne=?, summary_role_en=?, note_ne=?, note_en=?, icon=?, sort_order=? WHERE id=?`,
          [
            b.name_ne ?? ex.name_ne, b.name_en ?? ex.name_en, b.description_ne ?? ex.description_ne, b.description_en ?? ex.description_en,
            b.summary_role_ne ?? ex.summary_role_ne, b.summary_role_en ?? ex.summary_role_en, b.note_ne ?? ex.note_ne, b.note_en ?? ex.note_en,
            b.icon ?? ex.icon, b.sort_order !== undefined ? Number(b.sort_order) : ex.sort_order, id
          ]
        );
        return json({ ok: true, committee: await dbGet(db, 'SELECT * FROM committees WHERE id = ?', [id]) });
      }
      if (method === 'DELETE') {
        const ex = await dbGet(db, 'SELECT id FROM committees WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Committee not found' }, 404);
        await dbRun(db, 'DELETE FROM committee_members WHERE committee_id = ?', [id]);
        await dbRun(db, 'DELETE FROM committees WHERE id = ?', [id]);
        return json({ ok: true });
      }
    }
    const commMemAddMatch = path.match(/^\/api\/admin\/committees\/(\d+)\/members$/);
    if (commMemAddMatch && method === 'POST') {
      const committeeId = Number(commMemAddMatch[1]);
      const ex = await dbGet(db, 'SELECT id FROM committees WHERE id = ?', [committeeId]);
      if (!ex) return json({ ok: false, error: 'Committee not found' }, 404);
      const { fields: b } = await readBody(request);
      if (!b.name_ne && !b.name_en) return json({ ok: false, error: 'Member name is required' }, 400);
      const res = await dbRun(
        db,
        `INSERT INTO committee_members (committee_id, name_ne, name_en, role_ne, role_en, organization_ne, organization_en, responsibility_ne, responsibility_en, phone, email, remarks_ne, remarks_en, is_key_contact, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          committeeId, String(b.name_ne || b.name_en).trim(), String(b.name_en || b.name_ne).trim(),
          String(b.role_ne || b.role_en || ''), String(b.role_en || b.role_ne || ''),
          String(b.organization_ne || ''), String(b.organization_en || ''),
          String(b.responsibility_ne || ''), String(b.responsibility_en || ''),
          String(b.phone || ''), String(b.email || ''),
          String(b.remarks_ne || ''), String(b.remarks_en || ''),
          b.is_key_contact ? 1 : 0, Number(b.sort_order || 0)
        ]
      );
      return json({ ok: true, member: await dbGet(db, 'SELECT * FROM committee_members WHERE id = ?', [res.lastInsertRowid]) }, 201);
    }
    const commMemEditMatch = path.match(/^\/api\/admin\/committees\/(\d+)\/members\/(\d+)$/);
    if (commMemEditMatch) {
      const committeeId = Number(commMemEditMatch[1]);
      const memberId = Number(commMemEditMatch[2]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM committee_members WHERE id = ? AND committee_id = ?', [memberId, committeeId]);
        if (!ex) return json({ ok: false, error: 'Member not found' }, 404);
        const { fields: b } = await readBody(request);
        await dbRun(
          db,
          `UPDATE committee_members SET name_ne=?, name_en=?, role_ne=?, role_en=?, organization_ne=?, organization_en=?, responsibility_ne=?, responsibility_en=?, phone=?, email=?, remarks_ne=?, remarks_en=?, is_key_contact=?, sort_order=? WHERE id=?`,
          [
            b.name_ne ?? ex.name_ne, b.name_en ?? ex.name_en, b.role_ne ?? ex.role_ne, b.role_en ?? ex.role_en,
            b.organization_ne ?? ex.organization_ne, b.organization_en ?? ex.organization_en,
            b.responsibility_ne ?? ex.responsibility_ne, b.responsibility_en ?? ex.responsibility_en,
            b.phone ?? ex.phone, b.email ?? ex.email, b.remarks_ne ?? ex.remarks_ne, b.remarks_en ?? ex.remarks_en,
            b.is_key_contact !== undefined ? (b.is_key_contact ? 1 : 0) : ex.is_key_contact,
            b.sort_order !== undefined ? Number(b.sort_order) : ex.sort_order, memberId
          ]
        );
        return json({ ok: true, member: await dbGet(db, 'SELECT * FROM committee_members WHERE id = ?', [memberId]) });
      }
      if (method === 'DELETE') {
        const r = await dbRun(db, 'DELETE FROM committee_members WHERE id = ? AND committee_id = ?', [memberId, committeeId]);
        if (!r.changes) return json({ ok: false, error: 'Member not found' }, 404);
        return json({ ok: true });
      }
    }

    // Grievances
    if (path === '/api/admin/grievances' && method === 'GET') {
      const status = url.searchParams.get('status');
      let sql = 'SELECT * FROM grievances';
      const params = [];
      if (status && status !== 'all') {
        sql += ' WHERE status = ?';
        params.push(status);
      }
      sql += ' ORDER BY id DESC';
      return json({ ok: true, grievances: await dbAll(db, sql, params) });
    }
    const grvMatch = path.match(/^\/api\/admin\/grievances\/(\d+)$/);
    if (grvMatch) {
      const id = Number(grvMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM grievances WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Grievance not found' }, 404);
        const { fields: b } = await readBody(request);
        const status = ['pending', 'in_review', 'in_progress', 'resolved', 'closed', 'rejected'].includes(b.status) ? b.status : ex.status;
        const reply = b.admin_reply !== undefined ? String(b.admin_reply) : ex.admin_reply;
        const repliedAt = b.admin_reply !== undefined && String(b.admin_reply).trim()
          ? new Date().toISOString().replace('T', ' ').slice(0, 19)
          : ex.replied_at;
        await dbRun(
          db,
          `UPDATE grievances SET status=?, admin_reply=?, replied_at=?, updated_at=datetime('now') WHERE id=?`,
          [status, reply, repliedAt, id]
        );
        return json({ ok: true, grievance: await dbGet(db, 'SELECT * FROM grievances WHERE id = ?', [id]) });
      }
      if (method === 'DELETE') {
        const r = await dbRun(db, 'DELETE FROM grievances WHERE id = ?', [id]);
        if (!r.changes) return json({ ok: false, error: 'Grievance not found' }, 404);
        return json({ ok: true });
      }
    }

    // Users (ADMIN ONLY)
    if (path === '/api/admin/users' || path.startsWith('/api/admin/users/')) {
      if (!isAdmin) return json({ ok: false, error: 'Admin access required' }, 403);
    }
    if (path === '/api/admin/users' && method === 'GET') {
      const role = url.searchParams.get('role');
      const category = url.searchParams.get('category');
      const status = url.searchParams.get('status');
      const q = url.searchParams.get('q');
      let sql = 'SELECT * FROM users WHERE 1=1';
      const params = [];
      if (role && VALID_ROLES.includes(role)) {
        sql += ' AND role = ?';
        params.push(role);
      }
      if (category && category !== 'all') {
        sql += ' AND user_category = ?';
        params.push(String(category).trim().toLowerCase());
      }
      if (status === 'active' || status === '1') {
        sql += ' AND is_active = 1';
      } else if (status === 'inactive' || status === 'disabled' || status === '0') {
        sql += ' AND is_active = 0';
      }
      if (q && String(q).trim()) {
        const like = `%${String(q).trim()}%`;
        sql += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR kitta_no LIKE ? OR land_kitta_no LIKE ? OR lalpurja_no LIKE ?)';
        params.push(like, like, like, like, like, like);
      }
      sql += ' ORDER BY id ASC';
      const rows = await dbAll(db, sql, params);
      return json({ ok: true, users: rows.map(sanitizeUser) });
    }
    if (path === '/api/admin/users' && method === 'POST') {
      const { fields: b } = await readBody(request);
      if (!b.name || !b.email || !b.password) return json({ ok: false, error: 'name, email, and password are required' }, 400);
      if (String(b.password).length < 6) return json({ ok: false, error: 'Password must be at least 6 characters' }, 400);
      const email = String(b.email).trim().toLowerCase();
      const ex = await dbGet(db, 'SELECT id FROM users WHERE lower(email) = ?', [email]);
      if (ex) return json({ ok: false, error: 'Email already registered' }, 409);
      const role = VALID_ROLES.includes(b.role) ? b.role : 'user';
      const validCategory = normalizeUserCategory(b.user_category);
      const cleanLandKitta = String(b.land_kitta_no || '').trim();
      const cleanKitta = String(b.kitta_no || cleanLandKitta || '').trim();
      const hash = await hashPassword(b.password);
      const res = await dbRun(
        db,
        `INSERT INTO users (
          name, email, password_hash, phone, ward_no, kitta_no,
          user_category, land_kitta_no, land_area, land_ward_tole, lalpurja_no, land_notes,
          role, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          String(b.name).trim(), email, hash,
          String(b.phone || '').trim(), String(b.ward_no || '').trim(), cleanKitta,
          validCategory, cleanLandKitta, String(b.land_area || '').trim(),
          String(b.land_ward_tole || '').trim(), String(b.lalpurja_no || '').trim(), String(b.land_notes || '').trim(),
          role, toBoolInt(b.is_active, 1)
        ]
      );
      return json({ ok: true, user: sanitizeUser(await dbGet(db, 'SELECT * FROM users WHERE id = ?', [res.lastInsertRowid])) }, 201);
    }
    const usrMatch = path.match(/^\/api\/admin\/users\/(\d+)$/);
    if (usrMatch) {
      const id = Number(usrMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM users WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'User not found' }, 404);
        const { fields: b } = await readBody(request);
        const role = VALID_ROLES.includes(b.role) ? b.role : ex.role;
        const isActive = b.is_active !== undefined ? toBoolInt(b.is_active, ex.is_active) : ex.is_active;
        if (ex.role === 'admin' && ex.is_active && (role !== 'admin' || !isActive)) {
          const adminCountRow = await dbGet(db, `SELECT COUNT(*) AS c FROM users WHERE role = 'admin' AND is_active = 1`);
          if (Number(adminCountRow ? adminCountRow.c : 0) <= 1) {
            return json({ ok: false, error: 'Cannot demote or disable the last active administrator account.' }, 400);
          }
        }
        let email = ex.email;
        if (b.email !== undefined && String(b.email).trim() !== '') {
          const nextEmail = String(b.email).trim().toLowerCase();
          if (nextEmail !== ex.email.toLowerCase() && await dbGet(db, 'SELECT id FROM users WHERE lower(email) = ? AND id != ?', [nextEmail, id])) {
            return json({ ok: false, error: 'Email already in use by another account' }, 409);
          }
          email = nextEmail;
        }
        if (b.password !== undefined && String(b.password) !== '' && String(b.password).length < 6) {
          return json({ ok: false, error: 'Password must be at least 6 characters' }, 400);
        }
        const userCategory = b.user_category !== undefined
          ? normalizeUserCategory(b.user_category)
          : (ex.user_category || 'sthaniya');
        const landKittaNo = b.land_kitta_no !== undefined ? String(b.land_kitta_no).trim() : (ex.land_kitta_no || '');
        const kittaNo = b.kitta_no !== undefined ? String(b.kitta_no).trim() : (ex.kitta_no || landKittaNo);
        const landArea = b.land_area !== undefined ? String(b.land_area).trim() : (ex.land_area || '');
        const landWardTole = b.land_ward_tole !== undefined ? String(b.land_ward_tole).trim() : (ex.land_ward_tole || '');
        const lalpurjaNo = b.lalpurja_no !== undefined ? String(b.lalpurja_no).trim() : (ex.lalpurja_no || '');
        const landNotes = b.land_notes !== undefined ? String(b.land_notes).trim() : (ex.land_notes || '');
        if (b.password && String(b.password).length >= 6) {
          const hash = await hashPassword(b.password);
          await dbRun(
            db,
            `UPDATE users
             SET name=?, email=?, phone=?, ward_no=?, kitta_no=?,
                 user_category=?, land_kitta_no=?, land_area=?, land_ward_tole=?, lalpurja_no=?, land_notes=?,
                 role=?, is_active=?, password_hash=?, updated_at=datetime('now')
             WHERE id=?`,
            [
              b.name !== undefined ? String(b.name).trim() : ex.name,
              email,
              b.phone !== undefined ? String(b.phone).trim() : (ex.phone || ''),
              b.ward_no !== undefined ? String(b.ward_no).trim() : (ex.ward_no || ''),
              kittaNo, userCategory, landKittaNo, landArea, landWardTole, lalpurjaNo, landNotes,
              role, isActive, hash, id
            ]
          );
        } else {
          await dbRun(
            db,
            `UPDATE users
             SET name=?, email=?, phone=?, ward_no=?, kitta_no=?,
                 user_category=?, land_kitta_no=?, land_area=?, land_ward_tole=?, lalpurja_no=?, land_notes=?,
                 role=?, is_active=?, updated_at=datetime('now')
             WHERE id=?`,
            [
              b.name !== undefined ? String(b.name).trim() : ex.name,
              email,
              b.phone !== undefined ? String(b.phone).trim() : (ex.phone || ''),
              b.ward_no !== undefined ? String(b.ward_no).trim() : (ex.ward_no || ''),
              kittaNo, userCategory, landKittaNo, landArea, landWardTole, lalpurjaNo, landNotes,
              role, isActive, id
            ]
          );
        }
        if (!isActive) {
          await dbRun(db, 'DELETE FROM sessions WHERE user_id = ?', [id]);
        }
        return json({ ok: true, user: sanitizeUser(await dbGet(db, 'SELECT * FROM users WHERE id = ?', [id])) });
      }
      if (method === 'DELETE') {
        if (user && id === user.id) {
          return json({ ok: false, error: 'Cannot delete your own logged-in account.' }, 400);
        }
        const ex = await dbGet(db, 'SELECT * FROM users WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'User not found' }, 404);
        if (ex.role === 'admin' && ex.is_active) {
          const adminCountRow = await dbGet(db, `SELECT COUNT(*) AS c FROM users WHERE role = 'admin' AND is_active = 1`);
          if (Number(adminCountRow ? adminCountRow.c : 0) <= 1) {
            return json({ ok: false, error: 'Cannot delete the last active administrator account.' }, 400);
          }
        }
        await dbRun(db, 'DELETE FROM sessions WHERE user_id = ?', [id]);
        await dbRun(db, 'DELETE FROM users WHERE id = ?', [id]);
        return json({ ok: true });
      }
    }

    // Project Profile
    if (path === '/api/admin/project-profile' && method === 'GET') {
      const profile = await dbGet(db, 'SELECT * FROM project_profile WHERE id = 1');
      return json({ ok: true, profile: profile || null });
    }
    if (path === '/api/admin/project-profile' && method === 'PUT') {
      const { fields: b } = await readBody(request);
      const ex = (await dbGet(db, 'SELECT * FROM project_profile WHERE id = 1')) || {};
      const hasNewSqm = b.total_area_sqm !== undefined && b.total_area_sqm !== '';
      const totalAreaSqm = hasNewSqm ? NepalArea.parseSqm(b.total_area_sqm) : NepalArea.parseSqm(ex.total_area_sqm || 0);
      const autoRapd = totalAreaSqm > 0 ? NepalArea.sqmToRapd(totalAreaSqm) : null;
      const autoBkd = totalAreaSqm > 0 ? NepalArea.sqmToBkd(totalAreaSqm) : null;
      const pickStr = (k) => (b[k] !== undefined ? String(b[k]) : String(ex[k] || ''));
      const pickNum = (k) => (b[k] !== undefined && b[k] !== '' ? (Number(b[k]) || 0) : Number(ex[k] || 0));
      const rapdNe = (b.total_area_rapd_ne !== undefined && String(b.total_area_rapd_ne).trim() !== '')
        ? String(b.total_area_rapd_ne).trim()
        : ((!hasNewSqm && ex.total_area_rapd_ne) || (autoRapd ? `${autoRapd.ne} रोपनी` : ''));
      const rapdEn = (b.total_area_rapd_en !== undefined && String(b.total_area_rapd_en).trim() !== '')
        ? String(b.total_area_rapd_en).trim()
        : ((!hasNewSqm && ex.total_area_rapd_en) || (autoRapd ? `${autoRapd.en} Ropani` : ''));
      const bkdNe = (b.total_area_bkd_ne !== undefined && String(b.total_area_bkd_ne).trim() !== '')
        ? String(b.total_area_bkd_ne).trim()
        : ((!hasNewSqm && ex.total_area_bkd_ne) || (autoBkd ? `${autoBkd.ne} बिघा` : ''));
      const bkdEn = (b.total_area_bkd_en !== undefined && String(b.total_area_bkd_en).trim() !== '')
        ? String(b.total_area_bkd_en).trim()
        : ((!hasNewSqm && ex.total_area_bkd_en) || (autoBkd ? `${autoBkd.en} Bigha` : ''));

      await dbRun(
        db,
        `INSERT INTO project_profile (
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
          gps_lat, gps_lng, google_maps_url, updated_at
        ) VALUES (
          1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now')
        )
        ON CONFLICT(id) DO UPDATE SET
          project_name_ne=excluded.project_name_ne, project_name_en=excluded.project_name_en,
          phase_ne=excluded.phase_ne, phase_en=excluded.phase_en,
          province_ne=excluded.province_ne, province_en=excluded.province_en,
          district_ne=excluded.district_ne, district_en=excluded.district_en,
          municipality_ne=excluded.municipality_ne, municipality_en=excluded.municipality_en,
          ward_no=excluded.ward_no, location_ne=excluded.location_ne, location_en=excluded.location_en,
          legal_basis_ne=excluded.legal_basis_ne, legal_basis_en=excluded.legal_basis_en,
          gazette_date_bs=excluded.gazette_date_bs, gazette_date_ad=excluded.gazette_date_ad,
          gazette_ref=excluded.gazette_ref,
          total_area_sqm=excluded.total_area_sqm,
          total_area_rapd_ne=excluded.total_area_rapd_ne, total_area_rapd_en=excluded.total_area_rapd_en,
          total_area_bkd_ne=excluded.total_area_bkd_ne, total_area_bkd_en=excluded.total_area_bkd_en,
          original_parcels=excluded.original_parcels, developed_plots=excluded.developed_plots,
          beneficiary_families=excluded.beneficiary_families, sales_plots_count=excluded.sales_plots_count,
          avg_deduction_pct=excluded.avg_deduction_pct,
          total_cost_npr=excluded.total_cost_npr, municipal_seed_pct=excluded.municipal_seed_pct,
          tdf_loan_pct=excluded.tdf_loan_pct, federal_grant_npr=excluded.federal_grant_npr,
          project_status_ne=excluded.project_status_ne, project_status_en=excluded.project_status_en,
          boundary_east_ne=excluded.boundary_east_ne, boundary_east_en=excluded.boundary_east_en,
          boundary_west_ne=excluded.boundary_west_ne, boundary_west_en=excluded.boundary_west_en,
          boundary_north_ne=excluded.boundary_north_ne, boundary_north_en=excluded.boundary_north_en,
          boundary_south_ne=excluded.boundary_south_ne, boundary_south_en=excluded.boundary_south_en,
          gps_lat=excluded.gps_lat, gps_lng=excluded.gps_lng,
          google_maps_url=excluded.google_maps_url, updated_at=datetime('now')`,
        [
          pickStr('project_name_ne'), pickStr('project_name_en'), pickStr('phase_ne'), pickStr('phase_en'),
          pickStr('province_ne'), pickStr('province_en'), pickStr('district_ne'), pickStr('district_en'),
          pickStr('municipality_ne'), pickStr('municipality_en'), pickStr('ward_no'), pickStr('location_ne'), pickStr('location_en'),
          pickStr('legal_basis_ne'), pickStr('legal_basis_en'), pickStr('gazette_date_bs'), pickStr('gazette_date_ad'), pickStr('gazette_ref'),
          totalAreaSqm, rapdNe, rapdEn, bkdNe, bkdEn,
          Math.round(pickNum('original_parcels')), Math.round(pickNum('developed_plots')),
          Math.round(pickNum('beneficiary_families')), Math.round(pickNum('sales_plots_count')), pickNum('avg_deduction_pct'),
          pickNum('total_cost_npr'), pickNum('municipal_seed_pct'), pickNum('tdf_loan_pct'), pickNum('federal_grant_npr'),
          pickStr('project_status_ne'), pickStr('project_status_en'),
          pickStr('boundary_east_ne'), pickStr('boundary_east_en'), pickStr('boundary_west_ne'), pickStr('boundary_west_en'),
          pickStr('boundary_north_ne'), pickStr('boundary_north_en'), pickStr('boundary_south_ne'), pickStr('boundary_south_en'),
          pickNum('gps_lat'), pickNum('gps_lng'), pickStr('google_maps_url')
        ]
      );
      return json({ ok: true, profile: await dbGet(db, 'SELECT * FROM project_profile WHERE id = 1') });
    }

    // Display Settings (ADMIN ONLY)
    if (path === '/api/admin/display-settings' || path.startsWith('/api/admin/display-settings/')) {
      if (!isAdmin) return json({ ok: false, error: 'Admin access required' }, 403);
    }
    if (path === '/api/admin/display-settings' && method === 'GET') {
      return json({ ok: true, displayConfig: await getDisplayConfig(db) });
    }
    if (path === '/api/admin/display-settings' && method === 'PUT') {
      const { fields: b } = await readBody(request);
      const current = await getDisplayConfig(db);
      const patch = (b.displayConfig && typeof b.displayConfig === 'object')
        ? b.displayConfig
        : ((b.config && typeof b.config === 'object') ? b.config : b);
      const merged = mergeDisplayConfig({ ...current, ...patch });
      const jsonStr = JSON.stringify(merged);
      await dbRun(
        db,
        `INSERT INTO site_settings (key, value_ne, value_en, updated_at)
         VALUES ('display_config', ?, ?, datetime('now'))
         ON CONFLICT(key) DO UPDATE SET value_ne=excluded.value_ne, value_en=excluded.value_en, updated_at=datetime('now')`,
        [jsonStr, jsonStr]
      );
      return json({ ok: true, displayConfig: merged });
    }

    // Land Parcels
    if (path === '/api/admin/parcels' && method === 'GET') {
      const status = url.searchParams.get('status');
      const landType = url.searchParams.get('land_type');
      const ward = url.searchParams.get('ward');
      const q = url.searchParams.get('q');
      let sql = 'SELECT * FROM land_parcels WHERE 1=1';
      const params = [];
      if (status && status !== 'all') {
        sql += ' AND lalpurja_status = ?';
        params.push(String(status).trim());
      }
      if (landType && landType !== 'all') {
        sql += ' AND land_type = ?';
        params.push(String(landType).trim());
      }
      if (ward && ward !== 'all') {
        sql += ' AND sabik_ward = ?';
        params.push(NepalArea.toAsciiDigits(String(ward)).trim());
      }
      if (q && String(q).trim()) {
        const qRaw = String(q).trim();
        const qAscii = NepalArea.toAsciiDigits(qRaw);
        const likeRaw = `%${qRaw}%`;
        const likeAscii = `%${qAscii}%`;
        sql += ` AND (sabik_kitta_no LIKE ? OR new_kitta_no LIKE ? OR map_sheet_no LIKE ? OR new_plot_no LIKE ? OR lalpurja_no LIKE ? OR owner_name_ne LIKE ? OR owner_name_en LIKE ? OR phone LIKE ?)`;
        params.push(likeAscii, likeAscii, likeAscii, likeAscii, likeRaw, likeRaw, likeRaw, likeRaw);
      }
      sql += ' ORDER BY sabik_ward ASC, sabik_kitta_no ASC, id ASC';
      return json({ ok: true, parcels: await dbAll(db, sql, params) });
    }
    if (path === '/api/admin/parcels/bulk' && method === 'POST') {
      const { fields: b } = await readBody(request);
      const rows = Array.isArray(b) ? b : (Array.isArray(b.parcels) ? b.parcels : null);
      if (!rows || !rows.length) {
        return json({ ok: false, error: 'Provide a non-empty parcels array' }, 400);
      }
      let inserted = 0;
      let updated = 0;
      const errors = [];
      const upsert = b.upsert !== false;
      for (let idx = 0; idx < rows.length; idx++) {
        const raw = rows[idx];
        if (!raw || typeof raw !== 'object') {
          errors.push({ index: idx, error: 'Invalid row object' });
          continue;
        }
        const kitta = NepalArea.toAsciiDigits(String(raw.sabik_kitta_no || '')).trim();
        const ownerNe = String(raw.owner_name_ne || raw.owner_name_en || '').trim();
        if (!kitta || !ownerNe) {
          errors.push({ index: idx, error: 'sabik_kitta_no and owner_name_ne (or owner_name_en) are required' });
          continue;
        }
        const ward = NepalArea.toAsciiDigits(String(raw.sabik_ward || '10')).trim() || '10';
        let existing = null;
        if (upsert) {
          existing = raw.id
            ? await dbGet(db, 'SELECT * FROM land_parcels WHERE id = ?', [Number(raw.id)])
            : await dbGet(db, 'SELECT * FROM land_parcels WHERE sabik_ward = ? AND sabik_kitta_no = ?', [ward, kitta]);
        }
        const p = normalizeParcelData({ ...raw, sabik_ward: ward, sabik_kitta_no: kitta, owner_name_ne: ownerNe }, existing);
        if (existing) {
          await dbRun(
            db,
            `UPDATE land_parcels SET sabik_ward=?, sabik_kitta_no=?, map_sheet_no=?, owner_name_ne=?, owner_name_en=?, phone=?, land_type=?, original_area_sqm=?, original_area_rapd=?, original_area_bkd=?, deduction_pct=?, returned_area_sqm=?, returned_area_rapd=?, returned_area_bkd=?, new_block_no=?, new_plot_no=?, new_kitta_no=?, road_width_m=?, lalpurja_status=?, lalpurja_no=?, remarks_ne=?, remarks_en=?, is_public_visible=?, updated_at=datetime('now') WHERE id=?`,
            [
              p.sabik_ward, p.sabik_kitta_no, p.map_sheet_no, p.owner_name_ne, p.owner_name_en, p.phone,
              p.land_type, p.original_area_sqm, p.original_area_rapd, p.original_area_bkd,
              p.deduction_pct, p.returned_area_sqm, p.returned_area_rapd, p.returned_area_bkd,
              p.new_block_no, p.new_plot_no, p.new_kitta_no, p.road_width_m,
              p.lalpurja_status, p.lalpurja_no, p.remarks_ne, p.remarks_en, p.is_public_visible,
              existing.id
            ]
          );
          updated += 1;
        } else {
          await dbRun(
            db,
            `INSERT INTO land_parcels (sabik_ward, sabik_kitta_no, map_sheet_no, owner_name_ne, owner_name_en, phone, land_type, original_area_sqm, original_area_rapd, original_area_bkd, deduction_pct, returned_area_sqm, returned_area_rapd, returned_area_bkd, new_block_no, new_plot_no, new_kitta_no, road_width_m, lalpurja_status, lalpurja_no, remarks_ne, remarks_en, is_public_visible) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              p.sabik_ward, p.sabik_kitta_no, p.map_sheet_no, p.owner_name_ne, p.owner_name_en, p.phone,
              p.land_type, p.original_area_sqm, p.original_area_rapd, p.original_area_bkd,
              p.deduction_pct, p.returned_area_sqm, p.returned_area_rapd, p.returned_area_bkd,
              p.new_block_no, p.new_plot_no, p.new_kitta_no, p.road_width_m,
              p.lalpurja_status, p.lalpurja_no, p.remarks_ne, p.remarks_en, p.is_public_visible
            ]
          );
          inserted += 1;
        }
      }
      return json({ ok: true, inserted, updated, total: inserted + updated, errors }, 201);
    }
    if (path === '/api/admin/parcels' && method === 'POST') {
      const { fields: b } = await readBody(request);
      const kitta = NepalArea.toAsciiDigits(String(b.sabik_kitta_no || '')).trim();
      const ownerNe = String(b.owner_name_ne || b.owner_name_en || '').trim();
      if (!kitta || !ownerNe) {
        return json({ ok: false, error: 'sabik_kitta_no and owner_name_ne (or owner_name_en) are required' }, 400);
      }
      const p = normalizeParcelData({ ...b, sabik_kitta_no: kitta, owner_name_ne: ownerNe }, null);
      const res = await dbRun(
        db,
        `INSERT INTO land_parcels (sabik_ward, sabik_kitta_no, map_sheet_no, owner_name_ne, owner_name_en, phone, land_type, original_area_sqm, original_area_rapd, original_area_bkd, deduction_pct, returned_area_sqm, returned_area_rapd, returned_area_bkd, new_block_no, new_plot_no, new_kitta_no, road_width_m, lalpurja_status, lalpurja_no, remarks_ne, remarks_en, is_public_visible) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.sabik_ward, p.sabik_kitta_no, p.map_sheet_no, p.owner_name_ne, p.owner_name_en, p.phone,
          p.land_type, p.original_area_sqm, p.original_area_rapd, p.original_area_bkd,
          p.deduction_pct, p.returned_area_sqm, p.returned_area_rapd, p.returned_area_bkd,
          p.new_block_no, p.new_plot_no, p.new_kitta_no, p.road_width_m,
          p.lalpurja_status, p.lalpurja_no, p.remarks_ne, p.remarks_en, p.is_public_visible
        ]
      );
      return json({ ok: true, parcel: await dbGet(db, 'SELECT * FROM land_parcels WHERE id = ?', [res.lastInsertRowid]) }, 201);
    }
    const parcelMatch = path.match(/^\/api\/admin\/parcels\/(\d+)$/);
    if (parcelMatch) {
      const id = Number(parcelMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM land_parcels WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Parcel not found' }, 404);
        const { fields: b } = await readBody(request);
        const p = normalizeParcelData(b, ex);
        await dbRun(
          db,
          `UPDATE land_parcels SET sabik_ward=?, sabik_kitta_no=?, map_sheet_no=?, owner_name_ne=?, owner_name_en=?, phone=?, land_type=?, original_area_sqm=?, original_area_rapd=?, original_area_bkd=?, deduction_pct=?, returned_area_sqm=?, returned_area_rapd=?, returned_area_bkd=?, new_block_no=?, new_plot_no=?, new_kitta_no=?, road_width_m=?, lalpurja_status=?, lalpurja_no=?, remarks_ne=?, remarks_en=?, is_public_visible=?, updated_at=datetime('now') WHERE id=?`,
          [
            p.sabik_ward, p.sabik_kitta_no, p.map_sheet_no, p.owner_name_ne, p.owner_name_en, p.phone,
            p.land_type, p.original_area_sqm, p.original_area_rapd, p.original_area_bkd,
            p.deduction_pct, p.returned_area_sqm, p.returned_area_rapd, p.returned_area_bkd,
            p.new_block_no, p.new_plot_no, p.new_kitta_no, p.road_width_m,
            p.lalpurja_status, p.lalpurja_no, p.remarks_ne, p.remarks_en, p.is_public_visible, id
          ]
        );
        return json({ ok: true, parcel: await dbGet(db, 'SELECT * FROM land_parcels WHERE id = ?', [id]) });
      }
      if (method === 'DELETE') {
        const r = await dbRun(db, 'DELETE FROM land_parcels WHERE id = ?', [id]);
        if (!r.changes) return json({ ok: false, error: 'Parcel not found' }, 404);
        return json({ ok: true });
      }
    }

    // Financial Records
    if (path === '/api/admin/financials' && method === 'GET') {
      return json({ ok: true, financials: await dbAll(db, 'SELECT * FROM financial_records ORDER BY sort_order ASC, id ASC') });
    }
    if (path === '/api/admin/financials' && method === 'POST') {
      const { fields: b } = await readBody(request);
      const titleNe = String(b.title_ne || b.title_en || '').trim();
      const titleEn = String(b.title_en || b.title_ne || '').trim();
      if (!titleNe && !titleEn) return json({ ok: false, error: 'title_ne or title_en is required' }, 400);
      const maxRow = await dbGet(db, 'SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM financial_records');
      const sortOrder = b.sort_order !== undefined && b.sort_order !== '' ? Number(b.sort_order) : Number(maxRow?.max_sort || 0) + 1;
      const res = await dbRun(
        db,
        `INSERT INTO financial_records (record_type, title_ne, title_en, fiscal_year_bs, category_ne, category_en, planned_amount_npr, actual_amount_npr, percentage, status_ne, status_en, remarks_ne, remarks_en, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          sanitizeCategory(b.record_type, 'funding_source'), titleNe, titleEn,
          String(b.fiscal_year_bs || '').trim(), String(b.category_ne || '').trim(), String(b.category_en || '').trim(),
          Number(b.planned_amount_npr || 0), Number(b.actual_amount_npr || 0), Number(b.percentage || 0),
          String(b.status_ne || '').trim(), String(b.status_en || '').trim(),
          String(b.remarks_ne || '').trim(), String(b.remarks_en || '').trim(),
          b.is_visible !== undefined ? toBoolInt(b.is_visible, 1) : 1, sortOrder
        ]
      );
      const created = await dbGet(db, 'SELECT * FROM financial_records WHERE id = ?', [res.lastInsertRowid]);
      return json({ ok: true, record: created, financial: created }, 201);
    }
    const finMatch = path.match(/^\/api\/admin\/financials\/(\d+)$/);
    if (finMatch) {
      const id = Number(finMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM financial_records WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Financial record not found' }, 404);
        const { fields: b } = await readBody(request);
        await dbRun(
          db,
          `UPDATE financial_records SET record_type=?, title_ne=?, title_en=?, fiscal_year_bs=?, category_ne=?, category_en=?, planned_amount_npr=?, actual_amount_npr=?, percentage=?, status_ne=?, status_en=?, remarks_ne=?, remarks_en=?, is_visible=?, sort_order=? WHERE id=?`,
          [
            b.record_type !== undefined ? sanitizeCategory(b.record_type, ex.record_type) : ex.record_type,
            b.title_ne ?? ex.title_ne, b.title_en ?? ex.title_en, b.fiscal_year_bs ?? ex.fiscal_year_bs,
            b.category_ne ?? ex.category_ne, b.category_en ?? ex.category_en,
            b.planned_amount_npr !== undefined ? Number(b.planned_amount_npr || 0) : ex.planned_amount_npr,
            b.actual_amount_npr !== undefined ? Number(b.actual_amount_npr || 0) : ex.actual_amount_npr,
            b.percentage !== undefined ? Number(b.percentage || 0) : ex.percentage,
            b.status_ne ?? ex.status_ne, b.status_en ?? ex.status_en,
            b.remarks_ne ?? ex.remarks_ne, b.remarks_en ?? ex.remarks_en,
            b.is_visible !== undefined ? toBoolInt(b.is_visible, ex.is_visible) : ex.is_visible,
            b.sort_order !== undefined ? Number(b.sort_order) : ex.sort_order, id
          ]
        );
        const updated = await dbGet(db, 'SELECT * FROM financial_records WHERE id = ?', [id]);
        return json({ ok: true, record: updated, financial: updated });
      }
      if (method === 'DELETE') {
        const r = await dbRun(db, 'DELETE FROM financial_records WHERE id = ?', [id]);
        if (!r.changes) return json({ ok: false, error: 'Financial record not found' }, 404);
        return json({ ok: true });
      }
    }

    // Contribution Rules
    if (path === '/api/admin/contribution-rules' && method === 'GET') {
      return json({ ok: true, rules: await dbAll(db, 'SELECT * FROM contribution_rules ORDER BY sort_order ASC, id ASC') });
    }
    if (path === '/api/admin/contribution-rules' && method === 'POST') {
      const { fields: b } = await readBody(request);
      const nameNe = String(b.rule_name_ne || b.rule_name_en || '').trim();
      const nameEn = String(b.rule_name_en || b.rule_name_ne || '').trim();
      if (!nameNe && !nameEn) return json({ ok: false, error: 'rule_name_ne or rule_name_en is required' }, 400);
      const maxRow = await dbGet(db, 'SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM contribution_rules');
      const sortOrder = b.sort_order !== undefined && b.sort_order !== '' ? Number(b.sort_order) : Number(maxRow?.max_sort || 0) + 1;
      const res = await dbRun(
        db,
        `INSERT INTO contribution_rules (rule_name_ne, rule_name_en, road_width_m, plot_size_range_ne, plot_size_range_en, deduction_pct, description_ne, description_en, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          nameNe, nameEn, String(b.road_width_m || '').trim(),
          String(b.plot_size_range_ne || '').trim(), String(b.plot_size_range_en || '').trim(),
          Number(b.deduction_pct || 0),
          String(b.description_ne || '').trim(), String(b.description_en || '').trim(),
          b.is_visible !== undefined ? toBoolInt(b.is_visible, 1) : 1, sortOrder
        ]
      );
      return json({ ok: true, rule: await dbGet(db, 'SELECT * FROM contribution_rules WHERE id = ?', [res.lastInsertRowid]) }, 201);
    }
    const ruleMatch = path.match(/^\/api\/admin\/contribution-rules\/(\d+)$/);
    if (ruleMatch) {
      const id = Number(ruleMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM contribution_rules WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Contribution rule not found' }, 404);
        const { fields: b } = await readBody(request);
        await dbRun(
          db,
          `UPDATE contribution_rules SET rule_name_ne=?, rule_name_en=?, road_width_m=?, plot_size_range_ne=?, plot_size_range_en=?, deduction_pct=?, description_ne=?, description_en=?, is_visible=?, sort_order=? WHERE id=?`,
          [
            b.rule_name_ne ?? ex.rule_name_ne, b.rule_name_en ?? ex.rule_name_en,
            b.road_width_m ?? ex.road_width_m,
            b.plot_size_range_ne ?? ex.plot_size_range_ne, b.plot_size_range_en ?? ex.plot_size_range_en,
            b.deduction_pct !== undefined ? Number(b.deduction_pct || 0) : ex.deduction_pct,
            b.description_ne ?? ex.description_ne, b.description_en ?? ex.description_en,
            b.is_visible !== undefined ? toBoolInt(b.is_visible, ex.is_visible) : ex.is_visible,
            b.sort_order !== undefined ? Number(b.sort_order) : ex.sort_order, id
          ]
        );
        return json({ ok: true, rule: await dbGet(db, 'SELECT * FROM contribution_rules WHERE id = ?', [id]) });
      }
      if (method === 'DELETE') {
        const r = await dbRun(db, 'DELETE FROM contribution_rules WHERE id = ?', [id]);
        if (!r.changes) return json({ ok: false, error: 'Contribution rule not found' }, 404);
        return json({ ok: true });
      }
    }

    // Custom Sections & Entries
    if (path === '/api/admin/custom-sections' && method === 'GET') {
      const [sections, entries] = await Promise.all([
        dbAll(db, 'SELECT * FROM custom_sections ORDER BY sort_order ASC, id ASC'),
        dbAll(db, 'SELECT * FROM custom_entries ORDER BY sort_order ASC, id ASC')
      ]);
      const byId = {};
      for (const e of entries) {
        if (!byId[e.section_id]) byId[e.section_id] = [];
        byId[e.section_id].push(e);
      }
      return json({ ok: true, sections: sections.map((s) => formatCustomSection(s, byId)) });
    }
    if (path === '/api/admin/custom-sections' && method === 'POST') {
      const { fields: b } = await readBody(request);
      const titleNe = String(b.title_ne || b.title_en || '').trim();
      const titleEn = String(b.title_en || b.title_ne || '').trim();
      if (!titleNe && !titleEn) return json({ ok: false, error: 'title_ne or title_en is required' }, 400);
      let slug = toSlug(b.slug || titleEn || titleNe, 'section');
      if (await dbGet(db, 'SELECT id FROM custom_sections WHERE slug = ?', [slug])) {
        slug = `${slug}-${Date.now()}`;
      }
      let columnsJson = '[]';
      if (Array.isArray(b.columns)) {
        columnsJson = JSON.stringify(b.columns);
      } else if (typeof b.columns_json === 'string') {
        columnsJson = JSON.stringify(safeJsonParse(b.columns_json, []));
      }
      const maxRow = await dbGet(db, 'SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM custom_sections');
      const sortOrder = b.sort_order !== undefined && b.sort_order !== '' ? Number(b.sort_order) : Number(maxRow?.max_sort || 0) + 1;
      const res = await dbRun(
        db,
        `INSERT INTO custom_sections (slug, title_ne, title_en, description_ne, description_en, target_page, display_style, columns_json, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          slug, titleNe, titleEn,
          String(b.description_ne || '').trim(), String(b.description_en || '').trim(),
          sanitizeCategory(b.target_page, 'about'),
          sanitizeCategory(b.display_style, 'table'),
          columnsJson,
          b.is_visible !== undefined ? toBoolInt(b.is_visible, 1) : 1,
          sortOrder
        ]
      );
      const section = await dbGet(db, 'SELECT * FROM custom_sections WHERE id = ?', [res.lastInsertRowid]);
      return json({ ok: true, section: formatCustomSection(section, {}) }, 201);
    }
    const csEntriesMatch = path.match(/^\/api\/admin\/custom-sections\/(\d+)\/entries$/);
    if (csEntriesMatch && method === 'POST') {
      const sectionId = Number(csEntriesMatch[1]);
      const section = await dbGet(db, 'SELECT id FROM custom_sections WHERE id = ?', [sectionId]);
      if (!section) return json({ ok: false, error: 'Custom section not found' }, 404);
      const { fields: b } = await readBody(request);
      let dataJson = '{}';
      if (b.data && typeof b.data === 'object') {
        dataJson = JSON.stringify(b.data);
      } else if (typeof b.data_json === 'string') {
        dataJson = JSON.stringify(safeJsonParse(b.data_json, {}));
      }
      const maxRow = await dbGet(db, 'SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM custom_entries WHERE section_id = ?', [sectionId]);
      const sortOrder = b.sort_order !== undefined && b.sort_order !== '' ? Number(b.sort_order) : Number(maxRow?.max_sort || 0) + 1;
      const res = await dbRun(
        db,
        'INSERT INTO custom_entries (section_id, data_json, is_visible, sort_order) VALUES (?, ?, ?, ?)',
        [sectionId, dataJson, b.is_visible !== undefined ? toBoolInt(b.is_visible, 1) : 1, sortOrder]
      );
      const entry = await dbGet(db, 'SELECT * FROM custom_entries WHERE id = ?', [res.lastInsertRowid]);
      return json({ ok: true, entry: { ...entry, data: safeJsonParse(entry.data_json, {}) } }, 201);
    }
    const csEntryIdMatch = path.match(/^\/api\/admin\/custom-sections\/(\d+)\/entries\/(\d+)$/);
    if (csEntryIdMatch) {
      const sectionId = Number(csEntryIdMatch[1]);
      const entryId = Number(csEntryIdMatch[2]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM custom_entries WHERE id = ? AND section_id = ?', [entryId, sectionId]);
        if (!ex) return json({ ok: false, error: 'Custom entry not found' }, 404);
        const { fields: b } = await readBody(request);
        let dataJson = ex.data_json;
        if (b.data && typeof b.data === 'object') {
          dataJson = JSON.stringify(b.data);
        } else if (b.data_json !== undefined) {
          dataJson = typeof b.data_json === 'string'
            ? JSON.stringify(safeJsonParse(b.data_json, {}))
            : JSON.stringify(b.data_json || {});
        }
        await dbRun(
          db,
          'UPDATE custom_entries SET data_json=?, is_visible=?, sort_order=? WHERE id=? AND section_id=?',
          [
            dataJson,
            b.is_visible !== undefined ? toBoolInt(b.is_visible, ex.is_visible) : ex.is_visible,
            b.sort_order !== undefined ? Number(b.sort_order) : ex.sort_order,
            entryId, sectionId
          ]
        );
        const entry = await dbGet(db, 'SELECT * FROM custom_entries WHERE id = ?', [entryId]);
        return json({ ok: true, entry: { ...entry, data: safeJsonParse(entry.data_json, {}) } });
      }
      if (method === 'DELETE') {
        const r = await dbRun(db, 'DELETE FROM custom_entries WHERE id = ? AND section_id = ?', [entryId, sectionId]);
        if (!r.changes) return json({ ok: false, error: 'Custom entry not found' }, 404);
        return json({ ok: true });
      }
    }
    const csIdMatch = path.match(/^\/api\/admin\/custom-sections\/(\d+)$/);
    if (csIdMatch) {
      const id = Number(csIdMatch[1]);
      if (method === 'PUT') {
        const ex = await dbGet(db, 'SELECT * FROM custom_sections WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Custom section not found' }, 404);
        const { fields: b } = await readBody(request);
        let slug = ex.slug;
        if (b.slug !== undefined && String(b.slug).trim() !== '') {
          const nextSlug = toSlug(b.slug, 'section');
          if (nextSlug !== ex.slug && await dbGet(db, 'SELECT id FROM custom_sections WHERE slug = ? AND id != ?', [nextSlug, id])) {
            return json({ ok: false, error: 'Slug already in use' }, 409);
          }
          slug = nextSlug;
        }
        let columnsJson = ex.columns_json;
        if (Array.isArray(b.columns)) {
          columnsJson = JSON.stringify(b.columns);
        } else if (b.columns_json !== undefined) {
          columnsJson = typeof b.columns_json === 'string'
            ? JSON.stringify(safeJsonParse(b.columns_json, []))
            : JSON.stringify(b.columns_json || []);
        }
        await dbRun(
          db,
          `UPDATE custom_sections SET slug=?, title_ne=?, title_en=?, description_ne=?, description_en=?, target_page=?, display_style=?, columns_json=?, is_visible=?, sort_order=? WHERE id=?`,
          [
            slug, b.title_ne ?? ex.title_ne, b.title_en ?? ex.title_en,
            b.description_ne ?? ex.description_ne, b.description_en ?? ex.description_en,
            b.target_page !== undefined ? sanitizeCategory(b.target_page, ex.target_page) : ex.target_page,
            b.display_style !== undefined ? sanitizeCategory(b.display_style, ex.display_style) : ex.display_style,
            columnsJson,
            b.is_visible !== undefined ? toBoolInt(b.is_visible, ex.is_visible) : ex.is_visible,
            b.sort_order !== undefined ? Number(b.sort_order) : ex.sort_order, id
          ]
        );
        const [updated, entries] = await Promise.all([
          dbGet(db, 'SELECT * FROM custom_sections WHERE id = ?', [id]),
          dbAll(db, 'SELECT * FROM custom_entries WHERE section_id = ? ORDER BY sort_order ASC, id ASC', [id])
        ]);
        return json({ ok: true, section: formatCustomSection(updated, { [id]: entries }) });
      }
      if (method === 'DELETE') {
        const ex = await dbGet(db, 'SELECT id FROM custom_sections WHERE id = ?', [id]);
        if (!ex) return json({ ok: false, error: 'Custom section not found' }, 404);
        await dbRun(db, 'DELETE FROM custom_entries WHERE section_id = ?', [id]);
        await dbRun(db, 'DELETE FROM custom_sections WHERE id = ?', [id]);
        return json({ ok: true });
      }
    }

    // Settings (ADMIN ONLY)
    if (path === '/api/admin/settings' || path.startsWith('/api/admin/settings/')) {
      if (!isAdmin) return json({ ok: false, error: 'Admin access required' }, 403);
    }
    if (path === '/api/admin/settings' && method === 'GET') {
      const rows = await dbAll(db, 'SELECT key, value_ne, value_en, updated_at FROM site_settings ORDER BY key ASC');
      const settings = {};
      for (const r of rows) settings[r.key] = { ne: r.value_ne, en: r.value_en };
      return json({ ok: true, settings, rows });
    }
    if (path === '/api/admin/settings' && method === 'PUT') {
      const { fields: b } = await readBody(request);
      const upsert = async (key, valNe, valEn) => {
        await dbRun(
          db,
          `INSERT INTO site_settings (key, value_ne, value_en, updated_at) VALUES (?, ?, ?, datetime('now'))
           ON CONFLICT(key) DO UPDATE SET value_ne=excluded.value_ne, value_en=excluded.value_en, updated_at=datetime('now')`,
          [String(key).trim(), String(valNe ?? ''), String(valEn ?? '')]
        );
      };
      if (b.key) {
        await upsert(b.key, b.value_ne ?? b.ne ?? '', b.value_en ?? b.en ?? '');
      } else if (Array.isArray(b.settings)) {
        for (const item of b.settings) {
          if (item && item.key) {
            await upsert(item.key, item.value_ne ?? item.ne ?? '', item.value_en ?? item.en ?? '');
          }
        }
      } else if (b.settings && typeof b.settings === 'object') {
        for (const [k, val] of Object.entries(b.settings)) {
          if (val && typeof val === 'object') {
            await upsert(k, val.value_ne ?? val.ne ?? '', val.value_en ?? val.en ?? '');
          }
        }
      } else {
        return json({ ok: false, error: 'Provide { key, value_ne, value_en } or { settings }' }, 400);
      }
      return json({ ok: true, settings: await getSettingsMap(db) });
    }
  }

  // ---------------- .LPP RELATIONAL LAND POOLING ----------------
  if (path.startsWith('/api/lpp/')) {
    // Public transparency lookup endpoint
    if (path === '/api/lpp/parcels/transparency' && method === 'GET') {
      const displayConfig = await getDisplayConfig(db);
      if (!displayConfig.show_parcel_lookup) {
        return json({ ok: true, enabled: false, displayConfig, dossiers: [] });
      }
      const kitta = NepalArea.toAsciiDigits(String(url.searchParams.get('kitta') || '')).trim();
      const sheet = NepalArea.toAsciiDigits(String(url.searchParams.get('sheet') || '')).trim();
      const owner = String(url.searchParams.get('owner') || '').trim();
      const plot = NepalArea.toAsciiDigits(String(url.searchParams.get('plot') || '')).trim();
      const citizenship = NepalArea.toAsciiDigits(String(url.searchParams.get('citizenship') || '')).trim();
      if (!kitta && !sheet && !owner && !plot && !citizenship) {
        return json({ ok: true, enabled: true, displayConfig, dossiers: [] });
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
      const rows = await dbAll(db, sql, params);

      const showMalpot = displayConfig.transparency_show_malpot !== false;
      const showFrontages = displayConfig.transparency_show_frontages !== false;
      const showContrib = displayConfig.transparency_show_contributions !== false;
      const showCashComp = displayConfig.transparency_show_cash_comp !== false;
      const showReplotted = displayConfig.transparency_show_replotted !== false;
      const showBuildings = displayConfig.transparency_show_buildings !== false;
      const maskCit = displayConfig.transparency_mask_citizenship !== false;

      const dossiers = await Promise.all(rows.map(async (bp) => {
        const [malpotReferences, coOwners, frontages, contributions, summaryRow, replottedPlots, buildings] = await Promise.all([
          showMalpot
            ? dbAll(db, 'SELECT MothNo, PaanaNo FROM tblMalpotReferences WHERE LandOwnerId = ? OR Id = ? ORDER BY Id ASC', [bp.LandOwnerId, bp.MalpotReferenceId || -1])
            : Promise.resolve(null),
          dbAll(
            db,
            `SELECT lo.FullName, lo.FullNameNe, co.OwnershipSharePercent
             FROM tblBaselineParcelCoOwners co
             JOIN tblLandOwners lo ON lo.Id = co.LandOwnerId
             WHERE co.BaselineParcelId = ?
             ORDER BY co.Id ASC`,
            [bp.Id]
          ),
          showFrontages
            ? dbAll(
                db,
                `SELECT r.RoadName, r.RoadWidth, f.FacingDirection, f.FrontageLength
                 FROM tblParcelFrontages f
                 JOIN tblRoads r ON r.Id = f.RoadId
                 WHERE f.BaselineParcelId = ?
                 ORDER BY f.Id ASC`,
                [bp.Id]
              )
            : Promise.resolve(null),
          showContrib
            ? dbAll(
                db,
                `SELECT cc.CategoryName, cc.CategoryNameNe, cc.ContributionType, cc.IsDeduction,
                        pc.RateApplied, pc.ApplicableAreaSqm, pc.ContributionAmountSqm,
                        pc.IsManualOverride, pc.ManualOverrideReason
                 FROM tblParcelContributions pc
                 JOIN tblContributionCategories cc ON cc.Id = pc.ContributionCategoryId
                 WHERE pc.BaselineParcelId = ?
                 ORDER BY cc.DisplayOrder ASC, pc.Id ASC`,
                [bp.Id]
              )
            : Promise.resolve(null),
          dbGet(db, 'SELECT * FROM tblParcelContributionSummaries WHERE BaselineParcelId = ? ORDER BY Id DESC LIMIT 1', [bp.Id]),
          showReplotted
            ? dbAll(
                db,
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
            : Promise.resolve(null),
          showBuildings
            ? dbAll(
                db,
                `SELECT BuildingCode, BuildingName, BuildingUse, ConstructionType, StoreyCount, PlinthAreaSqm, BuildingCondition
                 FROM tblBuildingInventories
                 WHERE BaselineParcelId = ?
                 ORDER BY Id ASC`,
                [bp.Id]
              )
            : Promise.resolve(null)
        ]);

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
      }));

      return json({ ok: true, enabled: true, displayConfig, dossiers });
    }

    // Remaining /api/lpp/* endpoints require staff (admin or officer)
    if (!user) return json({ ok: false, error: 'Authentication required' }, 401);
    if (user.role !== 'admin' && user.role !== 'officer') {
      return json({ ok: false, error: 'Staff access required' }, 403);
    }
    const lppIsAdmin = user.role === 'admin';

    if (path === '/api/lpp/overview' && method === 'GET') {
      const [
        owners, namedOwners, malpotReferences, baselineParcels, replottedParcels, blocks, roads,
        contributionCategories, summaries, buildings, policies,
        conflicts, validationErrors, agg
      ] = await Promise.all([
        dbGet(db, 'SELECT COUNT(*) AS c FROM "tblLandOwners"'),
        dbGet(db, `SELECT COUNT(*) AS c FROM "tblLandOwners" WHERE ("IdentificationMethod" IS NULL OR "IdentificationMethod" != 'AnonymousOwner') AND ("FullName" NOT LIKE 'Anonymous Owner%')`),
        dbGet(db, 'SELECT COUNT(*) AS c FROM "tblMalpotReferences"'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM "tblBaselineParcels"'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM "tblReplottedParcels"'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM "tblBlocks"'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM "tblRoads"'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM "tblContributionCategories"'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM "tblParcelContributionSummaries"'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM "tblBuildingInventories"'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM "tblPolicySets"'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM "tblCitizenshipConflicts" WHERE IsResolved = 0'),
        dbGet(db, 'SELECT COUNT(*) AS c FROM "tblValidationErrors" WHERE IsResolved = 0'),
        dbGet(db, `
          SELECT
            COALESCE(SUM(OriginalAreaSqm), 0) AS originalAreaSqm,
            COALESCE(SUM(EffectiveAreaSqm), 0) AS effectiveAreaSqm,
            COALESCE(SUM(TotalContributionSqm), 0) AS totalContributionSqm,
            COALESCE(SUM(NetReturnableAreaSqm), 0) AS netReturnableAreaSqm,
            COALESCE(SUM(CashCompensationAmount), 0) AS totalCashCompensation
          FROM "tblParcelContributionSummaries"
        `)
      ]);
      const round2 = (n) => Math.round(Number(n || 0) * 100) / 100;
      const a = agg || {};
      return json({
        ok: true,
        counts: {
          owners: Number(owners?.c || 0),
          namedOwners: Number(namedOwners?.c || 0),
          malpotReferences: Number(malpotReferences?.c || 0),
          baselineParcels: Number(baselineParcels?.c || 0),
          replottedParcels: Number(replottedParcels?.c || 0),
          blocks: Number(blocks?.c || 0),
          roads: Number(roads?.c || 0),
          contributionCategories: Number(contributionCategories?.c || 0),
          summaries: Number(summaries?.c || 0),
          buildings: Number(buildings?.c || 0),
          policies: Number(policies?.c || 0),
          conflicts: Number(conflicts?.c || 0),
          validationErrors: Number(validationErrors?.c || 0)
        },
        totals: {
          originalAreaSqm: round2(a.originalAreaSqm),
          effectiveAreaSqm: round2(a.effectiveAreaSqm),
          totalContributionSqm: round2(a.totalContributionSqm),
          netReturnableAreaSqm: round2(a.netReturnableAreaSqm),
          totalCashCompensation: round2(a.totalCashCompensation)
        },
        file: {
          name: 'baireni-project.lpp (Cloudflare D1)',
          sizeBytes: 0,
          exists: true
        },
        architectureStatus: getCfArchitectureStatus(env)
      });
    }

    if (path === '/api/lpp/architecture-status' && method === 'GET') {
      return json({ ok: true, ...getCfArchitectureStatus(env) });
    }

    if (path === '/api/lpp/schema' && method === 'GET') {
      const tableNames = await listLppTablesD1(db);
      const tables = await Promise.all(tableNames.map(async (name) => {
        const q = quoteIdent(name);
        const [columns, foreignKeys, countRow] = await Promise.all([
          dbAll(db, `PRAGMA table_info(${q})`),
          dbAll(db, `PRAGMA foreign_key_list(${q})`),
          dbGet(db, `SELECT COUNT(*) AS c FROM ${q}`)
        ]);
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
      }));
      return json({ ok: true, tables });
    }

    const ownerDossierMatch = path.match(/^\/api\/lpp\/owners\/(\d+)\/dossier$/);
    if (ownerDossierMatch && method === 'GET') {
      const ownerId = Number(ownerDossierMatch[1]);
      const owner = await dbGet(db, 'SELECT * FROM tblLandOwners WHERE Id = ?', [ownerId]);
      if (!owner) return json({ ok: false, error: 'Landowner not found' }, 404);

      const [malpotReferences, baselineRows, replottedParcels] = await Promise.all([
        dbAll(db, 'SELECT * FROM tblMalpotReferences WHERE LandOwnerId = ? ORDER BY Id ASC', [ownerId]),
        dbAll(db, 'SELECT * FROM tblBaselineParcels WHERE LandOwnerId = ? ORDER BY Id ASC', [ownerId]),
        dbAll(
          db,
          `SELECT rp.*, rpo.OwnershipSharePercent, b.BlockName, b.BlockCode,
                  pt.TypeName AS PlotTypeName, pt.TypeCode AS PlotTypeCode
           FROM tblReplottedParcelOwners rpo
           JOIN tblReplottedParcels rp ON rp.Id = rpo.ReplottedParcelId
           LEFT JOIN tblBlocks b ON b.Id = rp.BlockId
           LEFT JOIN tblPlotTypes pt ON pt.Id = rp.PlotTypeId
           WHERE rpo.LandOwnerId = ?
           ORDER BY rp.Id ASC`,
          [ownerId]
        )
      ]);

      const baselineParcels = await Promise.all(baselineRows.map(async (bp) => {
        const [coOwners, frontages, contributions, summary, replottedMappings] = await Promise.all([
          dbAll(
            db,
            `SELECT co.*, lo.FullName, lo.FullNameNe, lo.CitizenshipNumber
             FROM tblBaselineParcelCoOwners co
             JOIN tblLandOwners lo ON lo.Id = co.LandOwnerId
             WHERE co.BaselineParcelId = ?
             ORDER BY co.Id ASC`,
            [bp.Id]
          ),
          dbAll(
            db,
            `SELECT f.*, r.RoadName, r.RoadCode, r.RoadWidth, r.SurfaceType
             FROM tblParcelFrontages f
             JOIN tblRoads r ON r.Id = f.RoadId
             WHERE f.BaselineParcelId = ?
             ORDER BY f.Id ASC`,
            [bp.Id]
          ),
          dbAll(
            db,
            `SELECT pc.*, cc.CategoryName, cc.CategoryNameNe, cc.ContributionType, cc.IsDeduction, cc.RateType
             FROM tblParcelContributions pc
             JOIN tblContributionCategories cc ON cc.Id = pc.ContributionCategoryId
             WHERE pc.BaselineParcelId = ?
             ORDER BY cc.DisplayOrder ASC, pc.Id ASC`,
            [bp.Id]
          ),
          dbGet(db, 'SELECT * FROM tblParcelContributionSummaries WHERE BaselineParcelId = ? ORDER BY Id DESC LIMIT 1', [bp.Id]),
          dbAll(
            db,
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
          )
        ]);
        return { ...bp, coOwners, frontages, contributions, summary: summary || null, replottedMappings };
      }));

      const baselineIds = baselineRows.map((b) => b.Id);
      let buildings = [];
      if (baselineIds.length > 0) {
        const ph = baselineIds.map(() => '?').join(', ');
        buildings = await dbAll(db, `SELECT * FROM tblBuildingInventories WHERE BaselineParcelId IN (${ph}) ORDER BY Id ASC`, baselineIds);
      }

      return json({ ok: true, owner, malpotReferences, baselineParcels, replottedParcels, buildings });
    }

    // Generic schema-adaptive CRUD: /api/lpp/table/:tableName[/:id]
    const lppTableIdMatch = path.match(/^\/api\/lpp\/table\/([^/]+)\/([^/]+)$/);
    if (lppTableIdMatch) {
      const table = await resolveValidLppTableD1(db, decodeURIComponent(lppTableIdMatch[1]));
      if (!table) return json({ ok: false, error: 'Table not found in .lpp schema' }, 404);
      const idParam = decodeURIComponent(lppTableIdMatch[2]);
      const cols = await getLppTableColumnsD1(db, table);
      const validCols = new Set(cols.map((c) => c.name));
      const pkCol = getPrimaryKeyColumn(cols);
      const qIdent = quoteIdent(table);

      if (method === 'PUT') {
        const existing = await dbGet(db, `SELECT * FROM ${qIdent} WHERE ${quoteIdent(pkCol)} = ?`, [idParam]);
        if (!existing) return json({ ok: false, error: 'Record not found' }, 404);
        const { fields: body } = await readBody(request);
        const data = body && typeof body === 'object' ? body : {};
        const updateCols = Object.keys(data).filter((k) => validCols.has(k) && k !== pkCol);
        if (validCols.has('LastModifiedDate') && !updateCols.includes('LastModifiedDate')) {
          updateCols.push('LastModifiedDate');
          data.LastModifiedDate = new Date().toISOString().replace('T', ' ').slice(0, 19);
        }
        if (!updateCols.length) return json({ ok: true, row: existing });
        const setClause = updateCols.map((k) => `${quoteIdent(k)} = ?`).join(', ');
        const values = updateCols.map((k) => normalizeSqlValue(data[k]));
        try {
          await dbRun(db, `UPDATE ${qIdent} SET ${setClause} WHERE ${quoteIdent(pkCol)} = ?`, [...values, idParam]);
        } catch (err) {
          return json({ ok: false, error: err?.message || 'Failed to update row' }, 400);
        }
        const row = await dbGet(db, `SELECT * FROM ${qIdent} WHERE ${quoteIdent(pkCol)} = ?`, [idParam]);
        return json({ ok: true, row });
      }

      if (method === 'DELETE') {
        if (!lppIsAdmin) return json({ ok: false, error: 'Admin access required' }, 403);
        try {
          const r = await dbRun(db, `DELETE FROM ${qIdent} WHERE ${quoteIdent(pkCol)} = ?`, [idParam]);
          if (!r.changes) return json({ ok: false, error: 'Record not found' }, 404);
        } catch (err) {
          return json({ ok: false, error: err?.message || 'Failed to delete row' }, 400);
        }
        return json({ ok: true });
      }
    }

    const lppTableMatch = path.match(/^\/api\/lpp\/table\/([^/]+)$/);
    if (lppTableMatch) {
      const table = await resolveValidLppTableD1(db, decodeURIComponent(lppTableMatch[1]));
      if (!table) return json({ ok: false, error: 'Table not found in .lpp schema' }, 404);
      const qIdent = quoteIdent(table);
      const cols = await getLppTableColumnsD1(db, table);
      const pkCol = getPrimaryKeyColumn(cols);

      if (method === 'GET') {
        const validColMap = new Map(cols.map((c) => [c.name, c]));
        const q = String(url.searchParams.get('q') || '').trim();
        const limitRaw = Number(url.searchParams.get('limit'));
        const offsetRaw = Number(url.searchParams.get('offset'));
        const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(500, Math.floor(limitRaw)) : 50;
        const offset = Number.isFinite(offsetRaw) && offsetRaw >= 0 ? Math.floor(offsetRaw) : 0;
        const rawSortBy = String(url.searchParams.get('sortBy') || '').trim();
        const sortBy = validColMap.has(rawSortBy) ? rawSortBy : pkCol;
        const sortDir = String(url.searchParams.get('sortDir') || 'asc').toLowerCase() === 'desc' ? 'DESC' : 'ASC';

        const whereParts = [];
        const params = [];

        if (q) {
          const qAscii = NepalArea.toAsciiDigits(q);
          const qNep = NepalArea.toNepaliDigits(q);
          const terms = Array.from(new Set([q, qAscii, qNep].filter(Boolean)));
          const searchClauses = [];
          for (const c of cols) {
            if (/blob/i.test(c.type || '')) continue;
            const cIdent = quoteIdent(c.name);
            for (const term of terms) {
              searchClauses.push(`CAST(${cIdent} AS TEXT) LIKE ?`);
              params.push(`%${term}%`);
            }
          }
          if (searchClauses.length) {
            whereParts.push(`(${searchClauses.join(' OR ')})`);
          }
        }

        const rawFilters = url.searchParams.get('filters');
        if (rawFilters) {
          const parsedFilters = safeJsonParse(rawFilters, null);
          if (parsedFilters && typeof parsedFilters === 'object' && !Array.isArray(parsedFilters)) {
            for (const [colKey, val] of Object.entries(parsedFilters)) {
              if (val === undefined || val === null || val === '') continue;
              const strVal = String(val);
              if (strVal === '__not_anonymous') {
                if (validColMap.has('IdentificationMethod') && validColMap.has('FullName')) {
                  whereParts.push(`(("IdentificationMethod" IS NULL OR "IdentificationMethod" != 'AnonymousOwner') AND ("FullName" NOT LIKE 'Anonymous Owner%'))`);
                }
                continue;
              }
              if (strVal === '__anonymous') {
                if (validColMap.has('IdentificationMethod') && validColMap.has('FullName')) {
                  whereParts.push(`("IdentificationMethod" = 'AnonymousOwner' OR "FullName" LIKE 'Anonymous Owner%')`);
                }
                continue;
              }
              if (!validColMap.has(colKey)) continue;
              const cIdent = quoteIdent(colKey);
              if (strVal === '__non_empty') {
                whereParts.push(`(${cIdent} IS NOT NULL AND TRIM(CAST(${cIdent} AS TEXT)) != '')`);
              } else if (strVal === '__empty') {
                whereParts.push(`(${cIdent} IS NULL OR TRIM(CAST(${cIdent} AS TEXT)) = '')`);
              } else {
                whereParts.push(`CAST(${cIdent} AS TEXT) = ?`);
                params.push(strVal);
              }
            }
          }
        }

        const where = whereParts.length ? ` WHERE ${whereParts.join(' AND ')}` : '';
        const filterColsMap = {
          tblLandOwners: ['IdentificationMethod', 'NeedsManualReview', 'Gender'],
          tblBaselineParcels: ['MapSheetNo', 'WardNo', 'LandUse', 'LandOwnershipType'],
          tblReplottedParcels: ['BlockId', 'PlotTypeId', 'LalpurjaStatus'],
          tblBlocks: ['BlockLandUse'],
          tblRoads: ['RoadWidth', 'RoadStatus', 'SurfaceType'],
          tblContributionCategories: ['ContributionType'],
          tblParcelContributionSummaries: ['IsFinalized']
        };
        const fCols = (filterColsMap[table] || []).filter((fc) => validColMap.has(fc));

        const [totalRow, rows, ...filterResults] = await Promise.all([
          dbGet(db, `SELECT COUNT(*) AS c FROM ${qIdent}${where}`, params),
          dbAll(db, `SELECT * FROM ${qIdent}${where} ORDER BY ${quoteIdent(sortBy)} ${sortDir}, ${quoteIdent(pkCol)} ASC LIMIT ? OFFSET ?`, [...params, limit, offset]),
          ...fCols.map((fc) => {
            const cIdent = quoteIdent(fc);
            return dbAll(
              db,
              `SELECT DISTINCT CAST(${cIdent} AS TEXT) AS v FROM ${qIdent} WHERE ${cIdent} IS NOT NULL AND TRIM(CAST(${cIdent} AS TEXT)) != '' ORDER BY v ASC LIMIT 60`
            );
          })
        ]);

        const filterOptions = {};
        fCols.forEach((fc, idx) => {
          filterOptions[fc] = (filterResults[idx] || []).map((r) => r.v);
        });

        return json({
          ok: true,
          table,
          columns: cols,
          rows,
          total: Number(totalRow ? totalRow.c : 0),
          limit,
          offset,
          filterOptions
        });
      }

      if (method === 'POST') {
        const validCols = new Set(cols.map((c) => c.name));
        const { fields: body } = await readBody(request);
        const data = body && typeof body === 'object' ? body : {};
        const insertCols = Object.keys(data).filter(
          (k) => validCols.has(k) && !(k === pkCol && (data[k] === '' || data[k] === null || data[k] === undefined))
        );
        if (!insertCols.length) {
          return json({ ok: false, error: 'No valid columns provided for insert' }, 400);
        }
        const ph = insertCols.map(() => '?').join(', ');
        const values = insertCols.map((k) => normalizeSqlValue(data[k]));
        let result;
        try {
          result = await dbRun(db, `INSERT INTO ${qIdent} (${insertCols.map(quoteIdent).join(', ')}) VALUES (${ph})`, values);
        } catch (err) {
          return json({ ok: false, error: err?.message || 'Failed to insert row' }, 400);
        }
        const id = data[pkCol] !== undefined && data[pkCol] !== '' && data[pkCol] !== null
          ? data[pkCol]
          : Number(result.lastInsertRowid);
        const row = await dbGet(db, `SELECT * FROM ${qIdent} WHERE ${quoteIdent(pkCol)} = ?`, [id]);
        return json({ ok: true, id, row }, 201);
      }
    }

    // Export / Import JSON & binary .lpp notices
    if (path === '/api/lpp/export-json' && method === 'GET') {
      const tableNames = orderLppTablesFkSafe(await listLppTablesD1(db));
      const tables = {};
      for (const name of tableNames) {
        tables[name] = await dbAll(db, `SELECT * FROM ${quoteIdent(name)}`);
      }
      const bundle = {
        format: 'baireni-lpp-json',
        version: 1,
        exportedAt: new Date().toISOString(),
        tables
      };
      return new Response(JSON.stringify(bundle, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': 'attachment; filename="baireni-project-lpp.json"'
        }
      });
    }

    if (path === '/api/lpp/import-json' && method === 'POST') {
      if (!lppIsAdmin) return json({ ok: false, error: 'Admin access required' }, 403);
      const { fields: bundle } = await readBody(request);
      if (!bundle || typeof bundle !== 'object') {
        return json({ ok: false, error: 'Invalid request body' }, 400);
      }

      const isPrimitiveSqlVal = (val) => {
        if (val === null || val === undefined) return true;
        const t = typeof val;
        if (t === 'string' || t === 'boolean') return true;
        if (t === 'number') return Number.isFinite(val);
        return false; // drop objects, arrays, blobs, typed arrays
      };
      const toPrimitiveSqlVal = (val) => {
        if (val === undefined || val === null) return null;
        if (typeof val === 'boolean') return val ? 1 : 0;
        if (typeof val === 'number') return Number.isFinite(val) ? val : null;
        return String(val);
      };
      const runBatchChunked = async (stmts, chunkSize = 80) => {
        if (!stmts.length) return;
        for (let i = 0; i < stmts.length; i += chunkSize) {
          const slice = stmts.slice(i, i + chunkSize);
          if (typeof db.batch === 'function') {
            await db.batch([db.prepare('PRAGMA defer_foreign_keys = true'), ...slice]);
          } else {
            await db.prepare('PRAGMA defer_foreign_keys = true').run();
            for (const s of slice) await s.run();
          }
        }
      };

      // Chunked Mode 1: reset all tbl* tables in reverse FK-safe order
      if (bundle.action === 'reset') {
        const existingSet = new Set(await listLppTablesD1(db));
        const ordered = orderLppTablesFkSafe(
          Array.from(new Set([...LPP_TABLE_IMPORT_ORDER, ...existingSet]))
        ).filter((t) => existingSet.has(t));
        const deleteStmts = [...ordered].reverse().map((t) => db.prepare(`DELETE FROM ${quoteIdent(t)}`));
        await runBatchChunked(deleteStmts, 80);
        return json({ ok: true });
      }

      const buildInsertStmt = (table, colInfo, row, idx) => {
        if (!row || typeof row !== 'object' || Array.isArray(row)) return null;
        const q = quoteIdent(table);
        const cols = [];
        const vals = [];
        const nowSql = new Date().toISOString().replace('T', ' ').slice(0, 19);

        for (const c of colInfo) {
          const name = c.name;
          const hasKey = Object.prototype.hasOwnProperty.call(row, name);
          let raw = hasKey ? row[name] : undefined;
          let forcedCode = false;
          if (!isPrimitiveSqlVal(raw)) raw = null;

          // Ensure UNIQUE NOT NULL code columns never fail on live D1 when real .lpp files omit them
          if (table === 'tblBlocks' && name === 'BlockCode' && (raw === null || raw === undefined || String(raw).trim() === '')) {
            raw = `BLK-${row.Id ?? (idx + 1)}`;
            forcedCode = true;
          } else if (table === 'tblRoads' && name === 'RoadCode' && (raw === null || raw === undefined || String(raw).trim() === '')) {
            raw = `RD-${row.Id ?? (idx + 1)}`;
            forcedCode = true;
          } else if (table === 'tblPlotTypes' && name === 'TypeCode' && (raw === null || raw === undefined || String(raw).trim() === '')) {
            raw = `PT-${row.Id ?? (idx + 1)}`;
            forcedCode = true;
          } else if (table === 'tblPolicySets' && name === 'PolicyCode' && (raw === null || raw === undefined || String(raw).trim() === '')) {
            raw = `POL-${row.Id ?? (idx + 1)}`;
            forcedCode = true;
          }

          if (Number(c.pk) === 1) {
            if (raw !== undefined && raw !== null && raw !== '') {
              cols.push(name);
              vals.push(toPrimitiveSqlVal(raw));
            }
            continue;
          }

          const isNullish = raw === undefined || raw === null;
          if (Number(c.notnull) === 1 && isNullish) {
            if (c.dflt_value !== null && c.dflt_value !== undefined) {
              continue; // let SQLite apply column DEFAULT
            }
            if (/date/i.test(name)) {
              cols.push(name);
              vals.push(nowSql);
            } else if (/int|real|float|double|num/i.test(c.type || '')) {
              cols.push(name);
              vals.push(0);
            } else {
              cols.push(name);
              vals.push('');
            }
            continue;
          }

          if (hasKey || forcedCode) {
            cols.push(name);
            vals.push(toPrimitiveSqlVal(raw));
          }
        }

        if (!cols.length) return null;
        const ph = cols.map(() => '?').join(', ');
        return db.prepare(`INSERT OR REPLACE INTO ${q} (${cols.map(quoteIdent).join(', ')}) VALUES (${ph})`).bind(...vals);
      };

      // Chunked Mode 2: insert a batch of rows for one validated tbl* table
      if (bundle.action === 'chunk') {
        const rawTable = String(bundle.table || '').trim();
        if (!/^tbl[A-Za-z0-9_]+$/.test(rawTable)) {
          return json({ ok: false, error: 'Invalid table name' }, 400);
        }
        const table = await resolveValidLppTableD1(db, rawTable);
        if (!table) {
          return json({ ok: true, table: rawTable, inserted: 0, skipped: true });
        }
        const rows = Array.isArray(bundle.rows) ? bundle.rows : null;
        if (!rows) return json({ ok: false, error: 'rows array is required' }, 400);
        if (!rows.length) return json({ ok: true, table, inserted: 0 });

        const colInfo = await getLppTableColumnsD1(db, table);
        const stmts = [];
        for (let i = 0; i < rows.length; i += 1) {
          const s = buildInsertStmt(table, colInfo, rows[i], i);
          if (s) stmts.push(s);
        }
        await runBatchChunked(stmts, 80);
        return json({ ok: true, table, inserted: stmts.length });
      }

      // Chunked Mode 3: finalize audit record
      if (bundle.action === 'finalize') {
        const sourceFileName = String(bundle.sourceFileName || bundle.sourceName || 'browser-lpp-sync.lpp').slice(0, 255);
        const totalRowsInFile = Number(bundle.totalRowsInFile || 0);
        const totalRowsImported = Number(bundle.totalRowsImported || 0);
        const tablesImported = Number(bundle.tablesImported || 0);
        const sessionRes = await dbRun(
          db,
          `INSERT INTO tblImportSessions (SourceFileName, SourceFilePath, TotalRowsInFile, TotalRowsImported, TotalRowsInvalid, IsReplaced, Notes)
           VALUES (?, '', ?, ?, 0, 1, ?)`,
          [
            sourceFileName,
            totalRowsInFile,
            totalRowsImported,
            `Chunked import of ${tablesImported} tables (${totalRowsImported} rows) via Cloudflare D1`
          ]
        );
        return json({
          ok: true,
          sessionId: Number(sessionRes.lastInsertRowid),
          totalRowsImported,
          tablesImported
        });
      }

      // Single-shot mode (backward compatible, batched in chunks of 80)
      if (!bundle.tables || typeof bundle.tables !== 'object') {
        return json({ ok: false, error: 'Invalid .lpp JSON bundle: expected { tables: { ... } } or { action: "reset"|"chunk"|"finalize" }' }, 400);
      }
      const replaceExisting = bundle.replaceExisting !== false;
      const destTablesSet = new Set(await listLppTablesD1(db));
      const matchingTables = orderLppTablesFkSafe(
        Object.keys(bundle.tables).filter((t) => destTablesSet.has(t) && Array.isArray(bundle.tables[t]))
      );
      let totalRowsInFile = 0;
      let totalRowsImported = 0;
      let tablesImported = 0;
      const details = [];

      if (replaceExisting && matchingTables.length > 0) {
        const deleteStmts = [...matchingTables]
          .reverse()
          .filter((t) => t !== 'tblImportSessions')
          .map((t) => db.prepare(`DELETE FROM ${quoteIdent(t)}`));
        await runBatchChunked(deleteStmts, 80);
      }

      for (const table of matchingTables) {
        if (table === 'tblImportSessions') continue;
        const rows = bundle.tables[table];
        totalRowsInFile += rows.length;
        if (!rows.length) {
          details.push({ table, rowsImported: 0 });
          continue;
        }
        const colInfo = await getLppTableColumnsD1(db, table);
        const stmts = [];
        for (let i = 0; i < rows.length; i += 1) {
          const s = buildInsertStmt(table, colInfo, rows[i], i);
          if (s) stmts.push(s);
        }
        await runBatchChunked(stmts, 80);
        totalRowsImported += stmts.length;
        tablesImported += 1;
        details.push({ table, rowsImported: stmts.length });
      }

      const sessionRes = await dbRun(
        db,
        `INSERT INTO tblImportSessions (SourceFileName, SourceFilePath, TotalRowsInFile, TotalRowsImported, TotalRowsInvalid, IsReplaced, Notes)
         VALUES (?, '', ?, ?, 0, ?, ?)`,
        [
          String(bundle.sourceFileName || bundle.sourceName || 'cf-json-sync.json'),
          totalRowsInFile,
          totalRowsImported,
          replaceExisting ? 1 : 0,
          `Imported ${tablesImported} tables via JSON bundle sync (Cloudflare D1)`
        ]
      );
      return json({ ok: true, tablesImported, totalRows: totalRowsImported, sessionId: Number(sessionRes.lastInsertRowid), details });
    }

    if ((path === '/api/lpp/import-lpp' && method === 'POST') || (path === '/api/lpp/export-lpp' && method === 'GET')) {
      if (!lppIsAdmin) return json({ ok: false, error: 'Admin access required' }, 403);
      return json({
        ok: false,
        error: 'Binary .lpp SQLite file upload/download is not supported on Cloudflare Workers runtime. Please use Export/Import JSON on Cloudflare Workers, or run .lpp binary sync on the local Node.js server.'
      }, 501);
    }

    return json({ ok: false, error: 'LPP API endpoint not found' }, 404);
  }

  // ---------------- DISCUSSIONS ----------------
  if (path === '/api/discussions/summary' && method === 'GET') {
    const rawIds = String(url.searchParams.get('ids') || '');
    const idSet = new Set();
    for (const part of rawIds.split(',')) {
      const n = parsePositiveInt(part.trim());
      if (n !== null) {
        idSet.add(n);
        if (idSet.size >= 200) break;
      }
    }
    const ids = Array.from(idSet);
    if (ids.length === 0) {
      return json({ ok: true, summary: {} });
    }
    const placeholders = ids.map(() => '?').join(',');
    const likerKey = await getLikerKey(request, url, user);

    const [likeRows, commentRows, shareRows, myLikeRows] = await Promise.all([
      dbAll(db, `SELECT notice_id, COUNT(*) AS cnt FROM news_likes WHERE notice_id IN (${placeholders}) GROUP BY notice_id`, ids),
      dbAll(db, `SELECT notice_id, COUNT(*) AS cnt FROM news_comments WHERE is_deleted = 0 AND notice_id IN (${placeholders}) GROUP BY notice_id`, ids),
      dbAll(db, `SELECT notice_id, COUNT(*) AS cnt FROM news_shares WHERE notice_id IN (${placeholders}) GROUP BY notice_id`, ids),
      dbAll(db, `SELECT notice_id FROM news_likes WHERE liker_key = ? AND notice_id IN (${placeholders})`, [likerKey, ...ids])
    ]);

    const likesMap = new Map(likeRows.map(r => [Number(r.notice_id), Number(r.cnt)]));
    const commentsMap = new Map(commentRows.map(r => [Number(r.notice_id), Number(r.cnt)]));
    const sharesMap = new Map(shareRows.map(r => [Number(r.notice_id), Number(r.cnt)]));
    const likedSet = new Set(myLikeRows.map(r => Number(r.notice_id)));

    const summary = {};
    for (const id of ids) {
      summary[id] = {
        likes: likesMap.get(id) || 0,
        comments: commentsMap.get(id) || 0,
        shares: sharesMap.get(id) || 0,
        likedByMe: likedSet.has(id)
      };
    }
    return json({ ok: true, summary });
  }

  const commentLikeMatch = path.match(/^\/api\/discussions\/comments\/([^/]+)\/like$/);
  if (commentLikeMatch && method === 'POST') {
    const commentId = parsePositiveInt(commentLikeMatch[1]);
    if (!commentId) return json({ ok: false, error: 'Invalid comment ID' }, 400);

    const comment = await dbGet(db, 'SELECT id FROM news_comments WHERE id = ? AND is_deleted = 0', [commentId]);
    if (!comment) return json({ ok: false, error: 'Comment not found' }, 404);

    const { fields: b } = await readBody(request);
    const likerKey = await getLikerKey(request, url, user, b);
    const userId = user ? user.id : null;

    const existing = await dbGet(
      db,
      'SELECT id FROM comment_likes WHERE comment_id = ? AND liker_key = ?',
      [commentId, likerKey]
    );

    let liked = false;
    if (existing) {
      await dbRun(db, 'DELETE FROM comment_likes WHERE comment_id = ? AND liker_key = ?', [commentId, likerKey]);
      liked = false;
    } else {
      await dbRun(
        db,
        'INSERT OR IGNORE INTO comment_likes (comment_id, liker_key, user_id, created_at) VALUES (?, ?, ?, ?)',
        [commentId, likerKey, userId, new Date().toISOString()]
      );
      liked = true;
    }

    const countRow = await dbGet(db, 'SELECT COUNT(*) AS cnt FROM comment_likes WHERE comment_id = ?', [commentId]);
    return json({ ok: true, liked, likes: Number(countRow ? countRow.cnt : 0) });
  }

  const commentDelMatch = path.match(/^\/api\/discussions\/comments\/([^/]+)$/);
  if (commentDelMatch && method === 'DELETE') {
    if (!user) return json({ ok: false, error: 'Authentication required' }, 401);
    const commentId = parsePositiveInt(commentDelMatch[1]);
    if (!commentId) return json({ ok: false, error: 'Invalid comment ID' }, 400);

    const comment = await dbGet(db, 'SELECT id, user_id FROM news_comments WHERE id = ? AND is_deleted = 0', [commentId]);
    if (!comment) return json({ ok: false, error: 'Comment not found' }, 404);
    if (!canUserDelete(user, comment.user_id)) {
      return json({ ok: false, error: 'Not authorized to delete this comment' }, 403);
    }

    // Explicitly delete comment_likes and child replies so cascading is guaranteed in D1
    await dbRun(
      db,
      'DELETE FROM comment_likes WHERE comment_id = ? OR comment_id IN (SELECT id FROM news_comments WHERE parent_id = ?)',
      [commentId, commentId]
    );
    await dbRun(db, 'DELETE FROM news_comments WHERE parent_id = ?', [commentId]);
    await dbRun(db, 'DELETE FROM news_comments WHERE id = ?', [commentId]);
    return json({ ok: true });
  }

  const discCommentsMatch = path.match(/^\/api\/discussions\/([^/]+)\/comments$/);
  if (discCommentsMatch && method === 'POST') {
    const noticeId = parsePositiveInt(discCommentsMatch[1]);
    if (!noticeId) return json({ ok: false, error: 'Invalid notice ID' }, 400);

    const { fields: b } = await readBody(request);
    const cleanBody = String((b && b.body) || '').trim();
    if (!cleanBody) return json({ ok: false, error: 'Comment text is required' }, 400);
    if (cleanBody.length > 2000) return json({ ok: false, error: 'Comment must be 2000 characters or fewer' }, 400);

    let userId = null;
    let finalAuthorName = '';
    let finalAuthorCategory = '';

    if (user) {
      userId = Number(user.id);
      finalAuthorName = String(user.full_name || user.name || '').trim() || 'User';
      finalAuthorCategory = normalizeDiscussionCategory(user.user_category || (b && b.author_category));
    } else {
      finalAuthorName = String((b && b.author_name) || '').trim();
      if (finalAuthorName.length < 2) {
        return json({ ok: false, error: 'Author name must be at least 2 characters' }, 400);
      }
      if (finalAuthorName.length > 100) {
        finalAuthorName = finalAuthorName.slice(0, 100);
      }
      finalAuthorCategory = normalizeDiscussionCategory(b && b.author_category);
    }

    let parentId = null;
    if (b && b.parent_id !== undefined && b.parent_id !== null && b.parent_id !== '') {
      parentId = parsePositiveInt(b.parent_id);
      if (!parentId) return json({ ok: false, error: 'Invalid parent_id' }, 400);
      const parent = await dbGet(db, 'SELECT id, notice_id FROM news_comments WHERE id = ? AND is_deleted = 0', [parentId]);
      if (!parent || Number(parent.notice_id) !== noticeId) {
        return json({ ok: false, error: 'Parent comment not found for this notice' }, 400);
      }
    }

    const now = new Date().toISOString();
    const result = await dbRun(
      db,
      `INSERT INTO news_comments (notice_id, parent_id, user_id, author_name, author_category, body, is_deleted, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)`,
      [noticeId, parentId, userId, finalAuthorName, finalAuthorCategory, cleanBody, now, now]
    );

    const insertedId = Number(result.lastInsertRowid);
    const comment = {
      id: insertedId,
      notice_id: noticeId,
      parent_id: parentId,
      user_id: userId,
      author_name: finalAuthorName,
      author_category: finalAuthorCategory,
      body: cleanBody,
      created_at: now,
      likes: 0,
      likedByMe: false,
      canDelete: canUserDelete(user, userId)
    };
    if (parentId === null) {
      comment.replies = [];
    }
    return json({ ok: true, comment }, 201);
  }

  const discLikeMatch = path.match(/^\/api\/discussions\/([^/]+)\/like$/);
  if (discLikeMatch && method === 'POST') {
    const noticeId = parsePositiveInt(discLikeMatch[1]);
    if (!noticeId) return json({ ok: false, error: 'Invalid notice ID' }, 400);

    const { fields: b } = await readBody(request);
    const likerKey = await getLikerKey(request, url, user, b);
    const userId = user ? user.id : null;

    const existing = await dbGet(
      db,
      'SELECT id FROM news_likes WHERE notice_id = ? AND liker_key = ?',
      [noticeId, likerKey]
    );

    let liked = false;
    if (existing) {
      await dbRun(db, 'DELETE FROM news_likes WHERE notice_id = ? AND liker_key = ?', [noticeId, likerKey]);
      liked = false;
    } else {
      await dbRun(
        db,
        'INSERT OR IGNORE INTO news_likes (notice_id, liker_key, user_id, created_at) VALUES (?, ?, ?, ?)',
        [noticeId, likerKey, userId, new Date().toISOString()]
      );
      liked = true;
    }

    const countRow = await dbGet(db, 'SELECT COUNT(*) AS cnt FROM news_likes WHERE notice_id = ?', [noticeId]);
    return json({ ok: true, liked, likes: Number(countRow ? countRow.cnt : 0) });
  }

  const discShareMatch = path.match(/^\/api\/discussions\/([^/]+)\/share$/);
  if (discShareMatch && method === 'POST') {
    const noticeId = parsePositiveInt(discShareMatch[1]);
    if (!noticeId) return json({ ok: false, error: 'Invalid notice ID' }, 400);

    const { fields: b } = await readBody(request);
    const rawPlatform = b && b.platform ? String(b.platform) : 'link';
    const platform = rawPlatform.trim().toLowerCase().slice(0, 32) || 'link';
    const userId = user ? user.id : null;

    await dbRun(
      db,
      'INSERT INTO news_shares (notice_id, platform, user_id, created_at) VALUES (?, ?, ?, ?)',
      [noticeId, platform, userId, new Date().toISOString()]
    );

    const countRow = await dbGet(db, 'SELECT COUNT(*) AS cnt FROM news_shares WHERE notice_id = ?', [noticeId]);
    return json({ ok: true, shares: Number(countRow ? countRow.cnt : 0) });
  }

  const discGetMatch = path.match(/^\/api\/discussions\/([^/]+)$/);
  if (discGetMatch && method === 'GET') {
    const noticeId = parsePositiveInt(discGetMatch[1]);
    if (!noticeId) return json({ ok: false, error: 'Invalid notice ID' }, 400);

    const likerKey = await getLikerKey(request, url, user);
    const [likesRow, sharesRow, myLikeRow, rows, commentLikeRows, myCommentLikeRows] = await Promise.all([
      dbGet(db, 'SELECT COUNT(*) AS cnt FROM news_likes WHERE notice_id = ?', [noticeId]),
      dbGet(db, 'SELECT COUNT(*) AS cnt FROM news_shares WHERE notice_id = ?', [noticeId]),
      dbGet(db, 'SELECT id FROM news_likes WHERE notice_id = ? AND liker_key = ?', [noticeId, likerKey]),
      dbAll(
        db,
        `SELECT id, notice_id, parent_id, user_id, author_name, author_category, body, created_at
         FROM news_comments
         WHERE notice_id = ? AND is_deleted = 0
         ORDER BY created_at ASC, id ASC`,
        [noticeId]
      ),
      dbAll(
        db,
        `SELECT cl.comment_id, COUNT(*) AS cnt
         FROM comment_likes cl
         JOIN news_comments nc ON nc.id = cl.comment_id
         WHERE nc.notice_id = ? AND nc.is_deleted = 0
         GROUP BY cl.comment_id`,
        [noticeId]
      ),
      dbAll(
        db,
        `SELECT cl.comment_id
         FROM comment_likes cl
         JOIN news_comments nc ON nc.id = cl.comment_id
         WHERE nc.notice_id = ? AND nc.is_deleted = 0 AND cl.liker_key = ?`,
        [noticeId, likerKey]
      )
    ]);

    const commentLikeMap = new Map(commentLikeRows.map(r => [Number(r.comment_id), Number(r.cnt)]));
    const myCommentLikeSet = new Set(myCommentLikeRows.map(r => Number(r.comment_id)));

    const byId = new Map();
    const formatted = rows.map(row => {
      const item = {
        id: Number(row.id),
        notice_id: Number(row.notice_id),
        parent_id: row.parent_id != null ? Number(row.parent_id) : null,
        user_id: row.user_id != null ? Number(row.user_id) : null,
        author_name: row.author_name,
        author_category: row.author_category || '',
        body: row.body,
        created_at: row.created_at,
        likes: commentLikeMap.get(Number(row.id)) || 0,
        likedByMe: myCommentLikeSet.has(Number(row.id)),
        canDelete: canUserDelete(user, row.user_id)
      };
      byId.set(item.id, item);
      return item;
    });

    const topLevel = [];
    const topLevelMap = new Map();

    for (const item of formatted) {
      if (item.parent_id === null) {
        item.replies = [];
        topLevel.push(item);
        topLevelMap.set(item.id, item);
      }
    }

    for (const item of formatted) {
      if (item.parent_id !== null) {
        let cursor = byId.get(item.parent_id);
        let depth = 0;
        while (cursor && cursor.parent_id !== null && depth < 10) {
          cursor = byId.get(cursor.parent_id);
          depth += 1;
        }
        const root = cursor ? topLevelMap.get(cursor.id) : null;
        if (root) {
          root.replies.push(item);
        } else {
          item.replies = [];
          topLevel.push(item);
          topLevelMap.set(item.id, item);
        }
      }
    }

    topLevel.reverse();

    return json({
      ok: true,
      noticeId,
      likes: Number(likesRow ? likesRow.cnt : 0),
      shares: Number(sharesRow ? sharesRow.cnt : 0),
      likedByMe: Boolean(myLikeRow),
      totalComments: formatted.length,
      comments: topLevel
    });
  }

  return json({ ok: false, error: 'API endpoint not found' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const decodedPath = decodeURIComponent(url.pathname);

    // Redirect large 71.25 MB MIT Final Report PDF to Google Drive
    if (decodedPath.includes('Baireni Land Pooling Project - Final Report')) {
      return Response.redirect(MIT_PDF_DRIVE_URL, 302);
    }

    // Serve small D1-backed admin uploads
    const d1UploadMatch = url.pathname.match(/^\/uploads\/d1\/(\d+)$/);
    if (d1UploadMatch) {
      const row = await dbGet(env.DB, 'SELECT filename, mime_type, data_base64 FROM uploaded_files WHERE id = ?', [Number(d1UploadMatch[1])]);
      if (!row) return new Response('Not found', { status: 404 });
      return new Response(fromBase64(row.data_base64), {
        headers: {
          'Content-Type': row.mime_type || 'application/octet-stream',
          'Content-Disposition': `inline; filename="${row.filename}"`,
          'Cache-Control': 'public, max-age=86400'
        }
      });
    }

    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, env, url);
      } catch (err) {
        return json({ ok: false, error: err?.message || 'Internal Server Error' }, 500);
      }
    }

    return env.ASSETS.fetch(request);
  }
};
