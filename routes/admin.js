const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const { all, get, run, getDb, getDisplayConfig, mergeDisplayConfig } = require('../db/database');
const { requireStaff, requireAdmin, sanitizeUser, normalizeUserCategory } = require('./auth');
const NepalArea = require('../public/js/nepal-area');

const router = express.Router();
router.use(requireStaff);

const VALID_ROLES = ['admin', 'officer', 'user'];

function sanitizeCategory(val, fallback) {
  const clean = String(val || '').trim().replace(/[<>'"]/g, '').slice(0, 60);
  return clean || fallback;
}

function safeJsonParse(str, fallback) {
  try {
    const parsed = JSON.parse(str);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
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

const DOCS_UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'documents');
const GALLERY_UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'gallery');
fs.mkdirSync(DOCS_UPLOAD_DIR, { recursive: true });
fs.mkdirSync(GALLERY_UPLOAD_DIR, { recursive: true });

function safeFilename(originalName) {
  const ext = path.extname(originalName || '').toLowerCase();
  const base = path.basename(originalName || 'file', ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 60) || 'upload';
  return `${Date.now()}_${base}${ext}`;
}

function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const docUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, DOCS_UPLOAD_DIR),
    filename: (req, file, cb) => cb(null, safeFilename(file.originalname))
  }),
  limits: { fileSize: 100 * 1024 * 1024 }
});

const galleryUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, GALLERY_UPLOAD_DIR),
    filename: (req, file, cb) => cb(null, safeFilename(file.originalname))
  }),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/^image\//.test(file.mimetype)) return cb(null, true);
    cb(new Error('Only image files are allowed for gallery uploads'));
  }
});

// ======================== OVERVIEW ========================
router.get('/overview', (req, res) => {
  try {
    const profileRow = get('SELECT total_cost_npr FROM project_profile WHERE id = 1');
    const counts = {
      notices: get('SELECT COUNT(*) AS c FROM notices').c,
      documents: get('SELECT COUNT(*) AS c FROM documents').c,
      gallery: get('SELECT COUNT(*) AS c FROM gallery_photos').c,
      grievances_total: get('SELECT COUNT(*) AS c FROM grievances').c,
      grievances_pending: get(`SELECT COUNT(*) AS c FROM grievances WHERE status = 'pending'`).c,
      grievances_in_review: get(`SELECT COUNT(*) AS c FROM grievances WHERE status = 'in_review'`).c,
      grievances_resolved: get(`SELECT COUNT(*) AS c FROM grievances WHERE status IN ('resolved', 'closed')`).c,
      users: get('SELECT COUNT(*) AS c FROM users').c,
      committees: get('SELECT COUNT(*) AS c FROM committees').c,
      committee_members: get('SELECT COUNT(*) AS c FROM committee_members').c,
      progress_items: get('SELECT COUNT(*) AS c FROM progress_items').c,
      parcels: get('SELECT COUNT(*) AS c FROM land_parcels').c,
      land_use: get('SELECT COUNT(*) AS c FROM land_use').c,
      infrastructure: get('SELECT COUNT(*) AS c FROM infrastructure').c,
      financials: get('SELECT COUNT(*) AS c FROM financial_records').c,
      custom_sections: get('SELECT COUNT(*) AS c FROM custom_sections').c,
      total_cost_npr: profileRow ? Number(profileRow.total_cost_npr || 0) : 0
    };
    const recentGrievances = all('SELECT * FROM grievances ORDER BY id DESC LIMIT 5');
    const recentNotices = all('SELECT * FROM notices ORDER BY id DESC LIMIT 5');
    res.json({ ok: true, counts, recentGrievances, recentNotices });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load admin overview' });
  }
});

// ======================== NOTICES ========================
router.get('/notices', (req, res) => {
  try {
    const notices = all('SELECT * FROM notices ORDER BY id DESC');
    res.json({ ok: true, notices });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to fetch notices' });
  }
});

router.post('/notices', (req, res) => {
  try {
    const b = req.body || {};
    if (!b.title_ne && !b.title_en) {
      return res.status(400).json({ ok: false, error: 'title_ne or title_en is required' });
    }
    const titleNe = String(b.title_ne || b.title_en).trim();
    const titleEn = String(b.title_en || b.title_ne).trim();
    const contentNe = String(b.content_ne || b.content_en || '').trim();
    const contentEn = String(b.content_en || b.content_ne || '').trim();
    const resDb = run(
      `INSERT INTO notices (
        title_ne, title_en, summary_ne, summary_en, content_ne, content_en,
        note_ne, note_en, category, tag_ne, tag_en, date_bs, date_ad,
        location_ne, location_en, image_url, is_featured, is_ticker, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        titleNe, titleEn,
        String(b.summary_ne || contentNe.slice(0, 180)),
        String(b.summary_en || contentEn.slice(0, 180)),
        contentNe, contentEn,
        String(b.note_ne || ''), String(b.note_en || ''),
        String(b.category || 'notice'),
        String(b.tag_ne || 'सार्वजनिक सूचना'), String(b.tag_en || 'Public Notice'),
        String(b.date_bs || b.published_date || ''), String(b.date_ad || new Date().toISOString().slice(0, 10)),
        String(b.location_ne || 'बैरेनी, व्यास-१०'), String(b.location_en || 'Baireni, Vyas-10'),
        String(b.image_url || ''),
        b.is_featured ? 1 : 0, b.is_ticker ? 1 : 0,
        b.is_published === undefined ? 1 : (b.is_published ? 1 : 0)
      ]
    );
    const notice = get('SELECT * FROM notices WHERE id = ?', [Number(resDb.lastInsertRowid)]);
    res.status(201).json({ ok: true, notice });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to create notice' });
  }
});

router.put('/notices/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM notices WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Notice not found' });
    const b = req.body || {};
    run(
      `UPDATE notices SET
        title_ne = ?, title_en = ?, summary_ne = ?, summary_en = ?,
        content_ne = ?, content_en = ?, note_ne = ?, note_en = ?,
        category = ?, tag_ne = ?, tag_en = ?, date_bs = ?, date_ad = ?,
        location_ne = ?, location_en = ?, image_url = ?,
        is_featured = ?, is_ticker = ?, is_published = ?,
        updated_at = datetime('now')
       WHERE id = ?`,
      [
        b.title_ne !== undefined ? b.title_ne : existing.title_ne,
        b.title_en !== undefined ? b.title_en : existing.title_en,
        b.summary_ne !== undefined ? b.summary_ne : existing.summary_ne,
        b.summary_en !== undefined ? b.summary_en : existing.summary_en,
        b.content_ne !== undefined ? b.content_ne : existing.content_ne,
        b.content_en !== undefined ? b.content_en : existing.content_en,
        b.note_ne !== undefined ? b.note_ne : existing.note_ne,
        b.note_en !== undefined ? b.note_en : existing.note_en,
        b.category !== undefined ? b.category : existing.category,
        b.tag_ne !== undefined ? b.tag_ne : existing.tag_ne,
        b.tag_en !== undefined ? b.tag_en : existing.tag_en,
        b.date_bs !== undefined ? b.date_bs : (b.published_date !== undefined ? b.published_date : existing.date_bs),
        b.date_ad !== undefined ? b.date_ad : existing.date_ad,
        b.location_ne !== undefined ? b.location_ne : existing.location_ne,
        b.location_en !== undefined ? b.location_en : existing.location_en,
        b.image_url !== undefined ? b.image_url : existing.image_url,
        b.is_featured !== undefined ? (b.is_featured ? 1 : 0) : existing.is_featured,
        b.is_ticker !== undefined ? (b.is_ticker ? 1 : 0) : existing.is_ticker,
        b.is_published !== undefined ? (b.is_published ? 1 : 0) : existing.is_published,
        id
      ]
    );
    const notice = get('SELECT * FROM notices WHERE id = ?', [id]);
    res.json({ ok: true, notice });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update notice' });
  }
});

router.delete('/notices/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = run('DELETE FROM notices WHERE id = ?', [id]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Notice not found' });
    run(`DELETE FROM bookmarks WHERE item_type = 'notice' AND item_id = ?`, [id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete notice' });
  }
});

// ======================== DOCUMENTS ========================
router.get('/documents', (req, res) => {
  try {
    const documents = all('SELECT * FROM documents ORDER BY sort_order ASC, id DESC');
    res.json({ ok: true, documents });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to fetch documents' });
  }
});

router.post('/documents', docUpload.any(), (req, res) => {
  try {
    const b = req.body || {};
    const uploaded = req.files && req.files.length > 0 ? req.files[0] : null;
    if (!b.title_ne && !b.title_en) {
      return res.status(400).json({ ok: false, error: 'title_ne or title_en is required' });
    }
    const category = sanitizeCategory(b.category, 'publication');
    const fileUrl = uploaded ? `/uploads/documents/${uploaded.filename}` : String(b.file_url || '');
    const fileName = uploaded ? uploaded.originalname : String(b.file_name || '');
    const fileSize = uploaded ? formatFileSize(uploaded.size) : String(b.file_size || '');
    const mimeType = uploaded ? uploaded.mimetype : String(b.mime_type || 'application/pdf');

    const resDb = run(
      `INSERT INTO documents (
        title_ne, title_en, description_ne, description_en, category,
        category_label_ne, category_label_en, file_url, file_name, file_size,
        mime_type, icon, is_featured, published_date_bs, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(b.title_ne || b.title_en).trim(),
        String(b.title_en || b.title_ne).trim(),
        String(b.description_ne || b.description_en || '').trim(),
        String(b.description_en || b.description_ne || '').trim(),
        category,
        String(b.category_label_ne || ''),
        String(b.category_label_en || ''),
        fileUrl, fileName, fileSize, mimeType,
        String(b.icon || 'fas fa-file-pdf'),
        b.is_featured === true || b.is_featured === 'true' || b.is_featured === '1' || b.is_featured === 1 ? 1 : 0,
        String(b.published_date_bs || ''),
        Number(b.sort_order || 50)
      ]
    );
    const document = get('SELECT * FROM documents WHERE id = ?', [Number(resDb.lastInsertRowid)]);
    res.status(201).json({ ok: true, document });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to upload document' });
  }
});

router.put('/documents/:id', docUpload.any(), (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM documents WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Document not found' });
    const b = req.body || {};
    const uploaded = req.files && req.files.length > 0 ? req.files[0] : null;
    const category = b.category !== undefined && String(b.category).trim() !== ''
      ? sanitizeCategory(b.category, existing.category)
      : existing.category;

    run(
      `UPDATE documents SET
        title_ne = ?, title_en = ?, description_ne = ?, description_en = ?,
        category = ?, category_label_ne = ?, category_label_en = ?,
        file_url = ?, file_name = ?, file_size = ?, mime_type = ?,
        icon = ?, is_featured = ?, published_date_bs = ?, sort_order = ?
       WHERE id = ?`,
      [
        b.title_ne !== undefined ? b.title_ne : existing.title_ne,
        b.title_en !== undefined ? b.title_en : existing.title_en,
        b.description_ne !== undefined ? b.description_ne : existing.description_ne,
        b.description_en !== undefined ? b.description_en : existing.description_en,
        category,
        b.category_label_ne !== undefined ? b.category_label_ne : existing.category_label_ne,
        b.category_label_en !== undefined ? b.category_label_en : existing.category_label_en,
        uploaded ? `/uploads/documents/${uploaded.filename}` : (b.file_url !== undefined ? b.file_url : existing.file_url),
        uploaded ? uploaded.originalname : (b.file_name !== undefined ? b.file_name : existing.file_name),
        uploaded ? formatFileSize(uploaded.size) : (b.file_size !== undefined ? b.file_size : existing.file_size),
        uploaded ? uploaded.mimetype : (b.mime_type !== undefined ? b.mime_type : existing.mime_type),
        b.icon !== undefined ? b.icon : existing.icon,
        b.is_featured !== undefined ? (b.is_featured === true || b.is_featured === 'true' || b.is_featured === '1' || b.is_featured === 1 ? 1 : 0) : existing.is_featured,
        b.published_date_bs !== undefined ? b.published_date_bs : existing.published_date_bs,
        b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
        id
      ]
    );
    const document = get('SELECT * FROM documents WHERE id = ?', [id]);
    res.json({ ok: true, document });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update document' });
  }
});

router.delete('/documents/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM documents WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Document not found' });
    run('DELETE FROM documents WHERE id = ?', [id]);
    run(`DELETE FROM bookmarks WHERE item_type = 'document' AND item_id = ?`, [id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete document' });
  }
});

// ======================== GALLERY ========================
router.get('/gallery', (req, res) => {
  try {
    const photos = all('SELECT * FROM gallery_photos ORDER BY sort_order ASC, id DESC');
    res.json({ ok: true, photos });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to fetch gallery' });
  }
});

router.post('/gallery', galleryUpload.any(), (req, res) => {
  try {
    const b = req.body || {};
    const uploaded = req.files && req.files.length > 0 ? req.files[0] : null;
    const imageUrl = uploaded ? `/uploads/gallery/${uploaded.filename}` : String(b.image_url || '').trim();
    const filename = uploaded ? uploaded.filename : String(b.filename || path.basename(imageUrl) || 'photo.jpg');
    if (!imageUrl) {
      return res.status(400).json({ ok: false, error: 'An image file or image_url is required' });
    }
    const resDb = run(
      `INSERT INTO gallery_photos (
        title_ne, title_en, caption_ne, caption_en, category, image_url, filename, is_featured, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(b.title_ne || b.title_en || 'बैरेनी आयोजना तस्बिर').trim(),
        String(b.title_en || b.title_ne || 'Baireni Project Photo').trim(),
        String(b.caption_ne || b.caption_en || '').trim(),
        String(b.caption_en || b.caption_ne || '').trim(),
        sanitizeCategory(b.category, 'site'),
        imageUrl,
        filename,
        b.is_featured === true || b.is_featured === 'true' || b.is_featured === '1' || b.is_featured === 1 ? 1 : 0,
        Number(b.sort_order || 100)
      ]
    );
    const photo = get('SELECT * FROM gallery_photos WHERE id = ?', [Number(resDb.lastInsertRowid)]);
    res.status(201).json({ ok: true, photo });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to add gallery photo' });
  }
});

router.put('/gallery/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM gallery_photos WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Photo not found' });
    const b = req.body || {};
    run(
      `UPDATE gallery_photos SET
        title_ne = ?, title_en = ?, caption_ne = ?, caption_en = ?,
        category = ?, is_featured = ?, sort_order = ?
       WHERE id = ?`,
      [
        b.title_ne !== undefined ? b.title_ne : existing.title_ne,
        b.title_en !== undefined ? b.title_en : existing.title_en,
        b.caption_ne !== undefined ? b.caption_ne : existing.caption_ne,
        b.caption_en !== undefined ? b.caption_en : existing.caption_en,
        b.category !== undefined ? sanitizeCategory(b.category, existing.category) : existing.category,
        b.is_featured !== undefined ? toBoolInt(b.is_featured, existing.is_featured) : existing.is_featured,
        b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
        id
      ]
    );
    const photo = get('SELECT * FROM gallery_photos WHERE id = ?', [id]);
    res.json({ ok: true, photo });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update photo' });
  }
});

router.delete('/gallery/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = run('DELETE FROM gallery_photos WHERE id = ?', [id]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Photo not found' });
    run(`DELETE FROM bookmarks WHERE item_type = 'gallery' AND item_id = ?`, [id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete photo' });
  }
});

// ======================== CORE STATS ========================
router.get('/stats', (req, res) => {
  try {
    const stats = all('SELECT * FROM core_stats ORDER BY sort_order ASC, id ASC');
    res.json({ ok: true, stats });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to fetch stats' });
  }
});

router.post('/stats', (req, res) => {
  try {
    const b = req.body || {};
    const key = String(b.stat_key || `stat_${Date.now()}`).trim();
    const resDb = run(
      `INSERT INTO core_stats (stat_key, value_num, value_display_ne, value_display_en, label_ne, label_en, sublabel_ne, sublabel_en, icon, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        key, Number(b.value_num || 0),
        String(b.value_display_ne || b.value_num || ''),
        String(b.value_display_en || b.value_num || ''),
        String(b.label_ne || b.label_en || ''),
        String(b.label_en || b.label_ne || ''),
        String(b.sublabel_ne || ''),
        String(b.sublabel_en || ''),
        String(b.icon || 'fas fa-chart-area'),
        Number(b.sort_order || 10)
      ]
    );
    const stat = get('SELECT * FROM core_stats WHERE id = ?', [Number(resDb.lastInsertRowid)]);
    res.status(201).json({ ok: true, stat });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to create stat' });
  }
});

router.put('/stats/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM core_stats WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Stat not found' });
    const b = req.body || {};
    run(
      `UPDATE core_stats SET
        value_num = ?, value_display_ne = ?, value_display_en = ?,
        label_ne = ?, label_en = ?, sublabel_ne = ?, sublabel_en = ?,
        icon = ?, sort_order = ?
       WHERE id = ?`,
      [
        b.value_num !== undefined ? Number(b.value_num) : existing.value_num,
        b.value_display_ne !== undefined ? b.value_display_ne : existing.value_display_ne,
        b.value_display_en !== undefined ? b.value_display_en : existing.value_display_en,
        b.label_ne !== undefined ? b.label_ne : existing.label_ne,
        b.label_en !== undefined ? b.label_en : existing.label_en,
        b.sublabel_ne !== undefined ? b.sublabel_ne : existing.sublabel_ne,
        b.sublabel_en !== undefined ? b.sublabel_en : existing.sublabel_en,
        b.icon !== undefined ? b.icon : existing.icon,
        b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
        id
      ]
    );
    const stat = get('SELECT * FROM core_stats WHERE id = ?', [id]);
    res.json({ ok: true, stat });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update stat' });
  }
});

router.delete('/stats/:id', (req, res) => {
  try {
    const result = run('DELETE FROM core_stats WHERE id = ?', [Number(req.params.id)]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Stat not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete stat' });
  }
});

// ======================== LAND USE ========================
router.get('/land-use', (req, res) => {
  try {
    res.json({ ok: true, landUse: all('SELECT * FROM land_use ORDER BY sort_order ASC, id ASC') });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load land use' });
  }
});

router.post('/land-use', (req, res) => {
  try {
    const b = req.body || {};
    const catNe = String(b.category_ne || b.category_en || '').trim();
    const catEn = String(b.category_en || b.category_ne || '').trim();
    if (!catNe && !catEn) {
      return res.status(400).json({ ok: false, error: 'Category name is required' });
    }
    const maxRow = get('SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM land_use');
    const sortOrder = b.sort_order !== undefined && b.sort_order !== '' ? Number(b.sort_order) : Number(maxRow?.max_sort || 0) + 1;
    const areaSqmStr = String(b.area_sqm || '0').trim();
    const sqmNum = NepalArea.parseSqm(areaSqmStr);
    const autoRapd = sqmNum > 0 ? NepalArea.sqmToRapd(sqmNum) : null;
    const autoBkd = sqmNum > 0 ? NepalArea.sqmToBkd(sqmNum) : null;
    const rapdNe = String(b.area_ropani_ne || b.area_ropani_en || (autoRapd ? `${autoRapd.ne} रोपनी` : '')).trim();
    const rapdEn = String(b.area_ropani_en || b.area_ropani_ne || (autoRapd ? `${autoRapd.en} Ropani` : '')).trim();
    const bkdNe = String(b.area_bkd_ne || (autoBkd ? `${autoBkd.ne} बिघा` : '')).trim();
    const bkdEn = String(b.area_bkd_en || (autoBkd ? `${autoBkd.en} Bigha` : '')).trim();

    const resDb = run(
      `INSERT INTO land_use (
        category_ne, category_en, percentage, area_sqm,
        area_ropani_ne, area_ropani_en, area_bkd_ne, area_bkd_en,
        plot_count, is_visible, description_ne, description_en,
        color, icon, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        catNe,
        catEn,
        Number(b.percentage || 0),
        areaSqmStr,
        rapdNe,
        rapdEn,
        bkdNe,
        bkdEn,
        Number(b.plot_count || 0),
        b.is_visible !== undefined ? toBoolInt(b.is_visible, 1) : 1,
        String(b.description_ne || '').trim(),
        String(b.description_en || '').trim(),
        String(b.color || '#1a5276').trim(),
        String(b.icon || 'fas fa-layer-group').trim(),
        sortOrder
      ]
    );
    const created = get('SELECT * FROM land_use WHERE id = ?', [Number(resDb.lastInsertRowid)]);
    res.status(201).json({ ok: true, landUse: created });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to create land use classification' });
  }
});

router.put('/land-use/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM land_use WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Land use item not found' });
    const b = req.body || {};
    const areaSqmStr = b.area_sqm !== undefined ? String(b.area_sqm).trim() : existing.area_sqm;
    const sqmChanged = b.area_sqm !== undefined && areaSqmStr !== existing.area_sqm;
    const sqmNum = NepalArea.parseSqm(areaSqmStr);
    const autoRapd = sqmNum > 0 ? NepalArea.sqmToRapd(sqmNum) : null;
    const autoBkd = sqmNum > 0 ? NepalArea.sqmToBkd(sqmNum) : null;

    const rapdNe = b.area_ropani_ne !== undefined
      ? String(b.area_ropani_ne).trim()
      : (sqmChanged && autoRapd ? `${autoRapd.ne} रोपनी` : existing.area_ropani_ne);
    const rapdEn = b.area_ropani_en !== undefined
      ? String(b.area_ropani_en).trim()
      : (sqmChanged && autoRapd ? `${autoRapd.en} Ropani` : existing.area_ropani_en);
    const bkdNe = (b.area_bkd_ne !== undefined && String(b.area_bkd_ne).trim() !== '')
      ? String(b.area_bkd_ne).trim()
      : ((sqmChanged || !existing.area_bkd_ne) && autoBkd ? `${autoBkd.ne} बिघा` : (existing.area_bkd_ne || ''));
    const bkdEn = (b.area_bkd_en !== undefined && String(b.area_bkd_en).trim() !== '')
      ? String(b.area_bkd_en).trim()
      : ((sqmChanged || !existing.area_bkd_en) && autoBkd ? `${autoBkd.en} Bigha` : (existing.area_bkd_en || ''));

    run(
      `UPDATE land_use SET
        category_ne = ?, category_en = ?, percentage = ?, area_sqm = ?,
        area_ropani_ne = ?, area_ropani_en = ?, area_bkd_ne = ?, area_bkd_en = ?,
        plot_count = ?, is_visible = ?, description_ne = ?, description_en = ?,
        color = ?, icon = ?, sort_order = ?
       WHERE id = ?`,
      [
        b.category_ne !== undefined ? b.category_ne : existing.category_ne,
        b.category_en !== undefined ? b.category_en : existing.category_en,
        b.percentage !== undefined ? Number(b.percentage) : existing.percentage,
        areaSqmStr,
        rapdNe,
        rapdEn,
        bkdNe,
        bkdEn,
        b.plot_count !== undefined ? Number(b.plot_count || 0) : Number(existing.plot_count || 0),
        b.is_visible !== undefined ? toBoolInt(b.is_visible, existing.is_visible) : (existing.is_visible ?? 1),
        b.description_ne !== undefined ? b.description_ne : existing.description_ne,
        b.description_en !== undefined ? b.description_en : existing.description_en,
        b.color !== undefined ? b.color : existing.color,
        b.icon !== undefined ? b.icon : existing.icon,
        b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
        id
      ]
    );
    res.json({ ok: true, landUse: get('SELECT * FROM land_use WHERE id = ?', [id]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update land use' });
  }
});

router.delete('/land-use/:id', (req, res) => {
  try {
    const result = run('DELETE FROM land_use WHERE id = ?', [Number(req.params.id)]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Land use item not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete land use classification' });
  }
});

// ======================== INFRASTRUCTURE ========================
router.get('/infrastructure', (req, res) => {
  try {
    res.json({ ok: true, infrastructure: all('SELECT * FROM infrastructure ORDER BY sort_order ASC, id ASC') });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load infrastructure' });
  }
});

router.post('/infrastructure', (req, res) => {
  try {
    const b = req.body || {};
    const titleNe = String(b.title_ne || b.title_en || '').trim();
    const titleEn = String(b.title_en || b.title_ne || '').trim();
    if (!titleNe && !titleEn) {
      return res.status(400).json({ ok: false, error: 'title_ne or title_en is required' });
    }
    const maxRow = get('SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM infrastructure');
    const sortOrder = b.sort_order !== undefined && b.sort_order !== '' ? Number(b.sort_order) : Number(maxRow?.max_sort || 0) + 1;
    const resDb = run(
      `INSERT INTO infrastructure (
        title_ne, title_en, badge_ne, badge_en, description_ne, description_en,
        footer_ne, footer_en, specs_ne, specs_en, quantity_ne, quantity_en,
        status_ne, status_en, icon, accent_color, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        titleNe, titleEn,
        String(b.badge_ne || ''), String(b.badge_en || ''),
        String(b.description_ne || b.description_en || ''), String(b.description_en || b.description_ne || ''),
        String(b.footer_ne || ''), String(b.footer_en || ''),
        String(b.specs_ne || ''), String(b.specs_en || ''),
        String(b.quantity_ne || ''), String(b.quantity_en || ''),
        String(b.status_ne || ''), String(b.status_en || ''),
        String(b.icon || 'fas fa-road'), String(b.accent_color || '#2563eb'),
        sortOrder
      ]
    );
    res.status(201).json({ ok: true, item: get('SELECT * FROM infrastructure WHERE id = ?', [Number(resDb.lastInsertRowid)]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to create infrastructure item' });
  }
});

router.put('/infrastructure/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM infrastructure WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Infrastructure item not found' });
    const b = req.body || {};
    run(
      `UPDATE infrastructure SET
        title_ne = ?, title_en = ?, badge_ne = ?, badge_en = ?,
        description_ne = ?, description_en = ?, footer_ne = ?, footer_en = ?,
        specs_ne = ?, specs_en = ?, quantity_ne = ?, quantity_en = ?,
        status_ne = ?, status_en = ?, icon = ?, accent_color = ?, sort_order = ?
       WHERE id = ?`,
      [
        b.title_ne !== undefined ? b.title_ne : existing.title_ne,
        b.title_en !== undefined ? b.title_en : existing.title_en,
        b.badge_ne !== undefined ? b.badge_ne : existing.badge_ne,
        b.badge_en !== undefined ? b.badge_en : existing.badge_en,
        b.description_ne !== undefined ? b.description_ne : existing.description_ne,
        b.description_en !== undefined ? b.description_en : existing.description_en,
        b.footer_ne !== undefined ? b.footer_ne : existing.footer_ne,
        b.footer_en !== undefined ? b.footer_en : existing.footer_en,
        b.specs_ne !== undefined ? b.specs_ne : existing.specs_ne,
        b.specs_en !== undefined ? b.specs_en : existing.specs_en,
        b.quantity_ne !== undefined ? b.quantity_ne : existing.quantity_ne,
        b.quantity_en !== undefined ? b.quantity_en : existing.quantity_en,
        b.status_ne !== undefined ? b.status_ne : existing.status_ne,
        b.status_en !== undefined ? b.status_en : existing.status_en,
        b.icon !== undefined ? b.icon : existing.icon,
        b.accent_color !== undefined ? b.accent_color : existing.accent_color,
        b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
        id
      ]
    );
    res.json({ ok: true, item: get('SELECT * FROM infrastructure WHERE id = ?', [id]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update infrastructure item' });
  }
});

router.delete('/infrastructure/:id', (req, res) => {
  try {
    const result = run('DELETE FROM infrastructure WHERE id = ?', [Number(req.params.id)]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Infrastructure item not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete infrastructure item' });
  }
});

// ======================== WORKFLOW ========================
router.get('/workflow', (req, res) => {
  try {
    res.json({ ok: true, workflow: all('SELECT * FROM workflow_steps ORDER BY step_no ASC') });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load workflow' });
  }
});

router.post('/workflow', (req, res) => {
  try {
    const b = req.body || {};
    const titleNe = String(b.title_ne || b.title_en || '').trim();
    const titleEn = String(b.title_en || b.title_ne || '').trim();
    if (!titleNe && !titleEn) {
      return res.status(400).json({ ok: false, error: 'title_ne or title_en is required' });
    }
    const maxRow = get('SELECT COALESCE(MAX(step_no), 0) AS max_step FROM workflow_steps');
    const stepNo = b.step_no !== undefined && b.step_no !== '' ? Number(b.step_no) : Number(maxRow?.max_step || 0) + 1;
    if (get('SELECT id FROM workflow_steps WHERE step_no = ?', [stepNo])) {
      return res.status(409).json({ ok: false, error: `Workflow step #${stepNo} already exists` });
    }
    const status = b.status && ['completed', 'active', 'upcoming'].includes(b.status) ? b.status : 'upcoming';
    const resDb = run(
      `INSERT INTO workflow_steps (step_no, title_ne, title_en, description_ne, description_en, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        stepNo, titleNe, titleEn,
        String(b.description_ne || b.description_en || ''),
        String(b.description_en || b.description_ne || ''),
        status
      ]
    );
    res.status(201).json({ ok: true, step: get('SELECT * FROM workflow_steps WHERE id = ?', [Number(resDb.lastInsertRowid)]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to create workflow step' });
  }
});

router.put('/workflow/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM workflow_steps WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Workflow step not found' });
    const b = req.body || {};
    const status = b.status && ['completed', 'active', 'upcoming'].includes(b.status) ? b.status : existing.status;
    const stepNo = b.step_no !== undefined && b.step_no !== '' ? Number(b.step_no) : existing.step_no;
    if (stepNo !== existing.step_no && get('SELECT id FROM workflow_steps WHERE step_no = ? AND id != ?', [stepNo, id])) {
      return res.status(409).json({ ok: false, error: `Workflow step #${stepNo} already exists` });
    }
    run(
      `UPDATE workflow_steps SET step_no = ?, title_ne = ?, title_en = ?, description_ne = ?, description_en = ?, status = ? WHERE id = ?`,
      [
        stepNo,
        b.title_ne !== undefined ? b.title_ne : existing.title_ne,
        b.title_en !== undefined ? b.title_en : existing.title_en,
        b.description_ne !== undefined ? b.description_ne : existing.description_ne,
        b.description_en !== undefined ? b.description_en : existing.description_en,
        status,
        id
      ]
    );
    res.json({ ok: true, step: get('SELECT * FROM workflow_steps WHERE id = ?', [id]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update workflow step' });
  }
});

router.delete('/workflow/:id', (req, res) => {
  try {
    const result = run('DELETE FROM workflow_steps WHERE id = ?', [Number(req.params.id)]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Workflow step not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete workflow step' });
  }
});

// ======================== PROGRESS ========================
router.get('/progress', (req, res) => {
  try {
    const items = all('SELECT * FROM progress_items ORDER BY item_type ASC, sort_order ASC, id ASC');
    res.json({ ok: true, items });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load progress items' });
  }
});

router.post('/progress', (req, res) => {
  try {
    const b = req.body || {};
    const itemType = ['summary', 'indicator', 'spec', 'contract', 'milestone'].includes(b.item_type) ? b.item_type : 'indicator';
    const resDb = run(
      `INSERT INTO progress_items (
        item_type, title_ne, title_en, subtitle_ne, subtitle_en, description_ne, description_en,
        percentage, status_ne, status_en, status_code, contractor_ne, contractor_en,
        address_ne, address_en, tender_date_bs, contract_date_bs, date_bs, date_ad,
        quantity_ne, quantity_en, color, icon, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        itemType,
        String(b.title_ne || b.title_en || ''),
        String(b.title_en || b.title_ne || ''),
        String(b.subtitle_ne || ''), String(b.subtitle_en || ''),
        String(b.description_ne || ''), String(b.description_en || ''),
        Number(b.percentage || 0),
        String(b.status_ne || ''), String(b.status_en || ''),
        String(b.status_code || 'ongoing'),
        String(b.contractor_ne || ''), String(b.contractor_en || ''),
        String(b.address_ne || ''), String(b.address_en || ''),
        String(b.tender_date_bs || ''), String(b.contract_date_bs || ''),
        String(b.date_bs || ''), String(b.date_ad || ''),
        String(b.quantity_ne || ''), String(b.quantity_en || ''),
        String(b.color || '#3498db'), String(b.icon || 'fas fa-tasks'),
        Number(b.sort_order || 50)
      ]
    );
    res.status(201).json({ ok: true, item: get('SELECT * FROM progress_items WHERE id = ?', [Number(resDb.lastInsertRowid)]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to create progress item' });
  }
});

router.put('/progress/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM progress_items WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Progress item not found' });
    const b = req.body || {};
    const itemType = b.item_type && ['summary', 'indicator', 'spec', 'contract', 'milestone'].includes(b.item_type)
      ? b.item_type : existing.item_type;
    run(
      `UPDATE progress_items SET
        item_type = ?, title_ne = ?, title_en = ?, subtitle_ne = ?, subtitle_en = ?,
        description_ne = ?, description_en = ?, percentage = ?, status_ne = ?, status_en = ?,
        status_code = ?, contractor_ne = ?, contractor_en = ?, address_ne = ?, address_en = ?,
        tender_date_bs = ?, contract_date_bs = ?, date_bs = ?, date_ad = ?,
        quantity_ne = ?, quantity_en = ?, color = ?, icon = ?, sort_order = ?
       WHERE id = ?`,
      [
        itemType,
        b.title_ne !== undefined ? b.title_ne : existing.title_ne,
        b.title_en !== undefined ? b.title_en : existing.title_en,
        b.subtitle_ne !== undefined ? b.subtitle_ne : existing.subtitle_ne,
        b.subtitle_en !== undefined ? b.subtitle_en : existing.subtitle_en,
        b.description_ne !== undefined ? b.description_ne : existing.description_ne,
        b.description_en !== undefined ? b.description_en : existing.description_en,
        b.percentage !== undefined ? Number(b.percentage) : existing.percentage,
        b.status_ne !== undefined ? b.status_ne : existing.status_ne,
        b.status_en !== undefined ? b.status_en : existing.status_en,
        b.status_code !== undefined ? b.status_code : existing.status_code,
        b.contractor_ne !== undefined ? b.contractor_ne : existing.contractor_ne,
        b.contractor_en !== undefined ? b.contractor_en : existing.contractor_en,
        b.address_ne !== undefined ? b.address_ne : existing.address_ne,
        b.address_en !== undefined ? b.address_en : existing.address_en,
        b.tender_date_bs !== undefined ? b.tender_date_bs : existing.tender_date_bs,
        b.contract_date_bs !== undefined ? b.contract_date_bs : existing.contract_date_bs,
        b.date_bs !== undefined ? b.date_bs : (b.published_date !== undefined ? b.published_date : existing.date_bs),
        b.date_ad !== undefined ? b.date_ad : existing.date_ad,
        b.quantity_ne !== undefined ? b.quantity_ne : existing.quantity_ne,
        b.quantity_en !== undefined ? b.quantity_en : existing.quantity_en,
        b.color !== undefined ? b.color : existing.color,
        b.icon !== undefined ? b.icon : existing.icon,
        b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
        id
      ]
    );
    res.json({ ok: true, item: get('SELECT * FROM progress_items WHERE id = ?', [id]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update progress item' });
  }
});

router.delete('/progress/:id', (req, res) => {
  try {
    const result = run('DELETE FROM progress_items WHERE id = ?', [Number(req.params.id)]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Progress item not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete progress item' });
  }
});

// ======================== COMMITTEES & MEMBERS ========================
router.get('/committees', (req, res) => {
  try {
    const committees = all('SELECT * FROM committees ORDER BY sort_order ASC, id ASC');
    const members = all('SELECT * FROM committee_members ORDER BY sort_order ASC, id ASC');
    const byId = {};
    for (const m of members) {
      if (!byId[m.committee_id]) byId[m.committee_id] = [];
      byId[m.committee_id].push(m);
    }
    res.json({ ok: true, committees: committees.map(c => ({ ...c, members: byId[c.id] || [] })) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load committees' });
  }
});

router.post('/committees', (req, res) => {
  try {
    const b = req.body || {};
    const nameNe = String(b.name_ne || b.name_en || '').trim();
    const nameEn = String(b.name_en || b.name_ne || '').trim();
    if (!nameNe && !nameEn) {
      return res.status(400).json({ ok: false, error: 'name_ne or name_en is required' });
    }
    let slug = toSlug(b.slug || nameEn || nameNe, 'committee');
    if (get('SELECT id FROM committees WHERE slug = ?', [slug])) {
      slug = `${slug}-${Date.now()}`;
    }
    const maxRow = get('SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM committees');
    const sortOrder = b.sort_order !== undefined && b.sort_order !== '' ? Number(b.sort_order) : Number(maxRow?.max_sort || 0) + 1;
    const resDb = run(
      `INSERT INTO committees (
        slug, name_ne, name_en, description_ne, description_en,
        summary_role_ne, summary_role_en, note_ne, note_en, icon, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug, nameNe, nameEn,
        String(b.description_ne || ''), String(b.description_en || ''),
        String(b.summary_role_ne || ''), String(b.summary_role_en || ''),
        String(b.note_ne || ''), String(b.note_en || ''),
        String(b.icon || 'fas fa-users'), sortOrder
      ]
    );
    const committee = get('SELECT * FROM committees WHERE id = ?', [Number(resDb.lastInsertRowid)]);
    res.status(201).json({ ok: true, committee: { ...committee, members: [] } });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to create committee' });
  }
});

router.put('/committees/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM committees WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Committee not found' });
    const b = req.body || {};
    run(
      `UPDATE committees SET
        name_ne = ?, name_en = ?, description_ne = ?, description_en = ?,
        summary_role_ne = ?, summary_role_en = ?, note_ne = ?, note_en = ?, icon = ?, sort_order = ?
       WHERE id = ?`,
      [
        b.name_ne !== undefined ? b.name_ne : existing.name_ne,
        b.name_en !== undefined ? b.name_en : existing.name_en,
        b.description_ne !== undefined ? b.description_ne : existing.description_ne,
        b.description_en !== undefined ? b.description_en : existing.description_en,
        b.summary_role_ne !== undefined ? b.summary_role_ne : existing.summary_role_ne,
        b.summary_role_en !== undefined ? b.summary_role_en : existing.summary_role_en,
        b.note_ne !== undefined ? b.note_ne : existing.note_ne,
        b.note_en !== undefined ? b.note_en : existing.note_en,
        b.icon !== undefined ? b.icon : existing.icon,
        b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
        id
      ]
    );
    res.json({ ok: true, committee: get('SELECT * FROM committees WHERE id = ?', [id]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update committee' });
  }
});

router.delete('/committees/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = run('DELETE FROM committees WHERE id = ?', [id]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Committee not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete committee' });
  }
});

router.post('/committees/:id/members', (req, res) => {
  try {
    const committeeId = Number(req.params.id);
    const committee = get('SELECT id FROM committees WHERE id = ?', [committeeId]);
    if (!committee) return res.status(404).json({ ok: false, error: 'Committee not found' });
    const b = req.body || {};
    if (!b.name_ne && !b.name_en) {
      return res.status(400).json({ ok: false, error: 'name_ne or name_en is required' });
    }
    const resDb = run(
      `INSERT INTO committee_members (
        committee_id, name_ne, name_en, role_ne, role_en, organization_ne, organization_en,
        responsibility_ne, responsibility_en, phone, email, remarks_ne, remarks_en, is_key_contact, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        committeeId,
        String(b.name_ne || b.name_en).trim(),
        String(b.name_en || b.name_ne).trim(),
        String(b.role_ne || b.role_en || 'सदस्य').trim(),
        String(b.role_en || b.role_ne || 'Member').trim(),
        String(b.organization_ne || ''), String(b.organization_en || ''),
        String(b.responsibility_ne || ''), String(b.responsibility_en || ''),
        String(b.phone || ''), String(b.email || ''),
        String(b.remarks_ne || ''), String(b.remarks_en || ''),
        b.is_key_contact ? 1 : 0,
        Number(b.sort_order || 50)
      ]
    );
    res.status(201).json({ ok: true, member: get('SELECT * FROM committee_members WHERE id = ?', [Number(resDb.lastInsertRowid)]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to add member' });
  }
});

router.put('/committees/:id/members/:memberId', (req, res) => {
  try {
    const committeeId = Number(req.params.id);
    const memberId = Number(req.params.memberId);
    const existing = get('SELECT * FROM committee_members WHERE id = ? AND committee_id = ?', [memberId, committeeId]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Member not found' });
    const b = req.body || {};
    run(
      `UPDATE committee_members SET
        name_ne = ?, name_en = ?, role_ne = ?, role_en = ?,
        organization_ne = ?, organization_en = ?, responsibility_ne = ?, responsibility_en = ?,
        phone = ?, email = ?, remarks_ne = ?, remarks_en = ?, is_key_contact = ?, sort_order = ?
       WHERE id = ? AND committee_id = ?`,
      [
        b.name_ne !== undefined ? b.name_ne : existing.name_ne,
        b.name_en !== undefined ? b.name_en : existing.name_en,
        b.role_ne !== undefined ? b.role_ne : existing.role_ne,
        b.role_en !== undefined ? b.role_en : existing.role_en,
        b.organization_ne !== undefined ? b.organization_ne : existing.organization_ne,
        b.organization_en !== undefined ? b.organization_en : existing.organization_en,
        b.responsibility_ne !== undefined ? b.responsibility_ne : existing.responsibility_ne,
        b.responsibility_en !== undefined ? b.responsibility_en : existing.responsibility_en,
        b.phone !== undefined ? b.phone : existing.phone,
        b.email !== undefined ? b.email : existing.email,
        b.remarks_ne !== undefined ? b.remarks_ne : existing.remarks_ne,
        b.remarks_en !== undefined ? b.remarks_en : existing.remarks_en,
        b.is_key_contact !== undefined ? (b.is_key_contact ? 1 : 0) : existing.is_key_contact,
        b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
        memberId, committeeId
      ]
    );
    res.json({ ok: true, member: get('SELECT * FROM committee_members WHERE id = ?', [memberId]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update member' });
  }
});

router.delete('/committees/:id/members/:memberId', (req, res) => {
  try {
    const result = run('DELETE FROM committee_members WHERE id = ? AND committee_id = ?', [Number(req.params.memberId), Number(req.params.id)]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Member not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete member' });
  }
});

// ======================== GRIEVANCES ========================
router.get('/grievances', (req, res) => {
  try {
    const { status } = req.query;
    let sql = 'SELECT * FROM grievances';
    const params = [];
    if (status && status !== 'all') {
      sql += ' WHERE status = ?';
      params.push(status);
    }
    sql += ' ORDER BY id DESC';
    res.json({ ok: true, grievances: all(sql, params) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load grievances' });
  }
});

router.put('/grievances/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM grievances WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Grievance not found' });
    const b = req.body || {};
    const status = b.status && ['pending', 'in_review', 'in_progress', 'resolved', 'closed', 'rejected'].includes(b.status)
      ? b.status : existing.status;
    const adminReply = b.admin_reply !== undefined ? String(b.admin_reply) : existing.admin_reply;
    const repliedAt = b.admin_reply !== undefined && String(b.admin_reply).trim()
      ? new Date().toISOString().replace('T', ' ').slice(0, 19)
      : existing.replied_at;

    run(
      `UPDATE grievances SET status = ?, admin_reply = ?, replied_at = ?, updated_at = datetime('now') WHERE id = ?`,
      [status, adminReply, repliedAt, id]
    );
    res.json({ ok: true, grievance: get('SELECT * FROM grievances WHERE id = ?', [id]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update grievance' });
  }
});

router.delete('/grievances/:id', (req, res) => {
  try {
    const result = run('DELETE FROM grievances WHERE id = ?', [Number(req.params.id)]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Grievance not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete grievance' });
  }
});

// ======================== USERS (ADMIN ONLY) ========================
router.get('/users', requireAdmin, (req, res) => {
  try {
    const { q, role, category, status } = req.query;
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
    const rows = all(sql, params);
    res.json({ ok: true, users: rows.map(sanitizeUser) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load users' });
  }
});

router.post('/users', requireAdmin, (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone = '',
      ward_no = '',
      kitta_no = '',
      user_category = 'sthaniya',
      land_kitta_no = '',
      land_area = '',
      land_ward_tole = '',
      lalpurja_no = '',
      land_notes = '',
      role = 'user',
      is_active = 1
    } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ ok: false, error: 'name, email, and password are required' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ ok: false, error: 'Password must be at least 6 characters' });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    if (get('SELECT id FROM users WHERE lower(email) = ?', [normalizedEmail])) {
      return res.status(409).json({ ok: false, error: 'Email already registered' });
    }
    const validRole = VALID_ROLES.includes(role) ? role : 'user';
    const validCategory = normalizeUserCategory(user_category);
    const cleanLandKitta = String(land_kitta_no || '').trim();
    const cleanKitta = String(kitta_no || cleanLandKitta || '').trim();
    const hash = bcrypt.hashSync(String(password), 10);
    const resDb = run(
      `INSERT INTO users (
        name, email, password_hash, phone, ward_no, kitta_no,
        user_category, land_kitta_no, land_area, land_ward_tole, lalpurja_no, land_notes,
        role, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(name).trim(),
        normalizedEmail,
        hash,
        String(phone || '').trim(),
        String(ward_no || '').trim(),
        cleanKitta,
        validCategory,
        cleanLandKitta,
        String(land_area || '').trim(),
        String(land_ward_tole || '').trim(),
        String(lalpurja_no || '').trim(),
        String(land_notes || '').trim(),
        validRole,
        toBoolInt(is_active, 1)
      ]
    );
    const user = get('SELECT * FROM users WHERE id = ?', [Number(resDb.lastInsertRowid)]);
    res.status(201).json({ ok: true, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to create user' });
  }
});

router.put('/users/:id', requireAdmin, (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM users WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'User not found' });
    const b = req.body || {};
    const role = VALID_ROLES.includes(b.role) ? b.role : existing.role;
    const isActive = b.is_active !== undefined ? toBoolInt(b.is_active, existing.is_active) : existing.is_active;

    if (existing.role === 'admin' && existing.is_active && (role !== 'admin' || !isActive)) {
      const adminCountRow = get(`SELECT COUNT(*) AS c FROM users WHERE role = 'admin' AND is_active = 1`);
      if (Number(adminCountRow ? adminCountRow.c : 0) <= 1) {
        return res.status(400).json({ ok: false, error: 'Cannot demote or disable the last active administrator account.' });
      }
    }

    let email = existing.email;
    if (b.email !== undefined && String(b.email).trim() !== '') {
      const nextEmail = String(b.email).trim().toLowerCase();
      if (nextEmail !== existing.email.toLowerCase() && get('SELECT id FROM users WHERE lower(email) = ? AND id != ?', [nextEmail, id])) {
        return res.status(409).json({ ok: false, error: 'Email already in use by another account' });
      }
      email = nextEmail;
    }

    if (b.password !== undefined && String(b.password) !== '' && String(b.password).length < 6) {
      return res.status(400).json({ ok: false, error: 'Password must be at least 6 characters' });
    }

    const userCategory = b.user_category !== undefined
      ? normalizeUserCategory(b.user_category)
      : (existing.user_category || 'sthaniya');
    const landKittaNo = b.land_kitta_no !== undefined ? String(b.land_kitta_no).trim() : (existing.land_kitta_no || '');
    const landArea = b.land_area !== undefined ? String(b.land_area).trim() : (existing.land_area || '');
    const landWardTole = b.land_ward_tole !== undefined ? String(b.land_ward_tole).trim() : (existing.land_ward_tole || '');
    const lalpurjaNo = b.lalpurja_no !== undefined ? String(b.lalpurja_no).trim() : (existing.lalpurja_no || '');
    const landNotes = b.land_notes !== undefined ? String(b.land_notes).trim() : (existing.land_notes || '');

    if (b.password && String(b.password).length >= 6) {
      const hash = bcrypt.hashSync(String(b.password), 10);
      run(
        `UPDATE users
         SET name = ?, email = ?, phone = ?, ward_no = ?, kitta_no = ?,
             user_category = ?, land_kitta_no = ?, land_area = ?,
             land_ward_tole = ?, lalpurja_no = ?, land_notes = ?,
             role = ?, is_active = ?, password_hash = ?, updated_at = datetime('now')
         WHERE id = ?`,
        [
          b.name !== undefined ? String(b.name).trim() : existing.name,
          email,
          b.phone !== undefined ? b.phone : existing.phone,
          b.ward_no !== undefined ? b.ward_no : existing.ward_no,
          b.kitta_no !== undefined ? b.kitta_no : existing.kitta_no,
          userCategory, landKittaNo, landArea, landWardTole, lalpurjaNo, landNotes,
          role, isActive, hash, id
        ]
      );
    } else {
      run(
        `UPDATE users
         SET name = ?, email = ?, phone = ?, ward_no = ?, kitta_no = ?,
             user_category = ?, land_kitta_no = ?, land_area = ?,
             land_ward_tole = ?, lalpurja_no = ?, land_notes = ?,
             role = ?, is_active = ?, updated_at = datetime('now')
         WHERE id = ?`,
        [
          b.name !== undefined ? String(b.name).trim() : existing.name,
          email,
          b.phone !== undefined ? b.phone : existing.phone,
          b.ward_no !== undefined ? b.ward_no : existing.ward_no,
          b.kitta_no !== undefined ? b.kitta_no : existing.kitta_no,
          userCategory, landKittaNo, landArea, landWardTole, lalpurjaNo, landNotes,
          role, isActive, id
        ]
      );
    }
    if (!isActive) {
      run('DELETE FROM sessions WHERE user_id = ?', [id]);
    }
    const updated = get('SELECT * FROM users WHERE id = ?', [id]);
    res.json({ ok: true, user: sanitizeUser(updated) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update user' });
  }
});

router.delete('/users/:id', requireAdmin, (req, res) => {
  try {
    const id = Number(req.params.id);
    if (req.user && id === req.user.id) {
      return res.status(400).json({ ok: false, error: 'Cannot delete your own logged-in account.' });
    }
    const existing = get('SELECT * FROM users WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'User not found' });
    if (existing.role === 'admin' && existing.is_active) {
      const adminCountRow = get(`SELECT COUNT(*) AS c FROM users WHERE role = 'admin' AND is_active = 1`);
      if (Number(adminCountRow ? adminCountRow.c : 0) <= 1) {
        return res.status(400).json({ ok: false, error: 'Cannot delete the last active administrator account.' });
      }
    }
    run('DELETE FROM sessions WHERE user_id = ?', [id]);
    run('DELETE FROM users WHERE id = ?', [id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete user' });
  }
});

// ======================== PROJECT PROFILE ========================
router.get('/project-profile', (req, res) => {
  try {
    const profile = get('SELECT * FROM project_profile WHERE id = 1') || null;
    res.json({ ok: true, profile });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load project profile' });
  }
});

router.put('/project-profile', (req, res) => {
  try {
    const b = req.body || {};
    const existing = get('SELECT * FROM project_profile WHERE id = 1') || {};
    const hasNewSqm = b.total_area_sqm !== undefined && b.total_area_sqm !== '';
    const totalAreaSqm = hasNewSqm ? NepalArea.parseSqm(b.total_area_sqm) : NepalArea.parseSqm(existing.total_area_sqm || 0);
    const autoRapd = totalAreaSqm > 0 ? NepalArea.sqmToRapd(totalAreaSqm) : null;
    const autoBkd = totalAreaSqm > 0 ? NepalArea.sqmToBkd(totalAreaSqm) : null;

    const pickStr = (key) => (b[key] !== undefined ? String(b[key]) : String(existing[key] || ''));
    const pickNum = (key) => (b[key] !== undefined && b[key] !== '' ? (Number(b[key]) || 0) : Number(existing[key] || 0));

    const rapdNe = (b.total_area_rapd_ne !== undefined && String(b.total_area_rapd_ne).trim() !== '')
      ? String(b.total_area_rapd_ne).trim()
      : ((!hasNewSqm && existing.total_area_rapd_ne) || (autoRapd ? `${autoRapd.ne} रोपनी` : ''));
    const rapdEn = (b.total_area_rapd_en !== undefined && String(b.total_area_rapd_en).trim() !== '')
      ? String(b.total_area_rapd_en).trim()
      : ((!hasNewSqm && existing.total_area_rapd_en) || (autoRapd ? `${autoRapd.en} Ropani` : ''));
    const bkdNe = (b.total_area_bkd_ne !== undefined && String(b.total_area_bkd_ne).trim() !== '')
      ? String(b.total_area_bkd_ne).trim()
      : ((!hasNewSqm && existing.total_area_bkd_ne) || (autoBkd ? `${autoBkd.ne} बिघा` : ''));
    const bkdEn = (b.total_area_bkd_en !== undefined && String(b.total_area_bkd_en).trim() !== '')
      ? String(b.total_area_bkd_en).trim()
      : ((!hasNewSqm && existing.total_area_bkd_en) || (autoBkd ? `${autoBkd.en} Bigha` : ''));

    run(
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
        project_name_ne = excluded.project_name_ne,
        project_name_en = excluded.project_name_en,
        phase_ne = excluded.phase_ne,
        phase_en = excluded.phase_en,
        province_ne = excluded.province_ne,
        province_en = excluded.province_en,
        district_ne = excluded.district_ne,
        district_en = excluded.district_en,
        municipality_ne = excluded.municipality_ne,
        municipality_en = excluded.municipality_en,
        ward_no = excluded.ward_no,
        location_ne = excluded.location_ne,
        location_en = excluded.location_en,
        legal_basis_ne = excluded.legal_basis_ne,
        legal_basis_en = excluded.legal_basis_en,
        gazette_date_bs = excluded.gazette_date_bs,
        gazette_date_ad = excluded.gazette_date_ad,
        gazette_ref = excluded.gazette_ref,
        total_area_sqm = excluded.total_area_sqm,
        total_area_rapd_ne = excluded.total_area_rapd_ne,
        total_area_rapd_en = excluded.total_area_rapd_en,
        total_area_bkd_ne = excluded.total_area_bkd_ne,
        total_area_bkd_en = excluded.total_area_bkd_en,
        original_parcels = excluded.original_parcels,
        developed_plots = excluded.developed_plots,
        beneficiary_families = excluded.beneficiary_families,
        sales_plots_count = excluded.sales_plots_count,
        avg_deduction_pct = excluded.avg_deduction_pct,
        total_cost_npr = excluded.total_cost_npr,
        municipal_seed_pct = excluded.municipal_seed_pct,
        tdf_loan_pct = excluded.tdf_loan_pct,
        federal_grant_npr = excluded.federal_grant_npr,
        project_status_ne = excluded.project_status_ne,
        project_status_en = excluded.project_status_en,
        boundary_east_ne = excluded.boundary_east_ne,
        boundary_east_en = excluded.boundary_east_en,
        boundary_west_ne = excluded.boundary_west_ne,
        boundary_west_en = excluded.boundary_west_en,
        boundary_north_ne = excluded.boundary_north_ne,
        boundary_north_en = excluded.boundary_north_en,
        boundary_south_ne = excluded.boundary_south_ne,
        boundary_south_en = excluded.boundary_south_en,
        gps_lat = excluded.gps_lat,
        gps_lng = excluded.gps_lng,
        google_maps_url = excluded.google_maps_url,
        updated_at = datetime('now')`,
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
    res.json({ ok: true, profile: get('SELECT * FROM project_profile WHERE id = 1') });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update project profile' });
  }
});

// ======================== DISPLAY SETTINGS (ADMIN ONLY) ========================
router.get('/display-settings', requireAdmin, (req, res) => {
  try {
    res.json({ ok: true, displayConfig: getDisplayConfig() });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load display settings' });
  }
});

router.put('/display-settings', requireAdmin, (req, res) => {
  try {
    const b = req.body || {};
    const current = getDisplayConfig();
    const patch = (b.displayConfig && typeof b.displayConfig === 'object')
      ? b.displayConfig
      : ((b.config && typeof b.config === 'object') ? b.config : b);
    const merged = mergeDisplayConfig({ ...current, ...patch });
    const json = JSON.stringify(merged);
    run(
      `INSERT INTO site_settings (key, value_ne, value_en, updated_at)
       VALUES ('display_config', ?, ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value_ne = excluded.value_ne, value_en = excluded.value_en, updated_at = datetime('now')`,
      [json, json]
    );
    res.json({ ok: true, displayConfig: merged });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update display settings' });
  }
});

// ======================== LAND PARCELS (कित्ता / LONG SHEET) ========================
router.get('/parcels', (req, res) => {
  try {
    const { q, status, land_type, ward } = req.query;
    let sql = 'SELECT * FROM land_parcels WHERE 1=1';
    const params = [];

    if (status && status !== 'all') {
      sql += ' AND lalpurja_status = ?';
      params.push(String(status).trim());
    }
    if (land_type && land_type !== 'all') {
      sql += ' AND land_type = ?';
      params.push(String(land_type).trim());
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
      sql += ` AND (
        sabik_kitta_no LIKE ? OR new_kitta_no LIKE ? OR map_sheet_no LIKE ?
        OR new_plot_no LIKE ? OR lalpurja_no LIKE ?
        OR owner_name_ne LIKE ? OR owner_name_en LIKE ? OR phone LIKE ?
      )`;
      params.push(likeAscii, likeAscii, likeAscii, likeAscii, likeRaw, likeRaw, likeRaw, likeRaw);
    }

    sql += ' ORDER BY sabik_ward ASC, sabik_kitta_no ASC, id ASC';
    res.json({ ok: true, parcels: all(sql, params) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load land parcels' });
  }
});

router.post('/parcels/bulk', (req, res) => {
  try {
    const b = req.body || {};
    const rows = Array.isArray(b) ? b : (Array.isArray(b.parcels) ? b.parcels : null);
    if (!rows || !rows.length) {
      return res.status(400).json({ ok: false, error: 'Provide a non-empty parcels array' });
    }
    const db = getDb();
    let inserted = 0;
    let updated = 0;
    const errors = [];

    const findById = db.prepare('SELECT * FROM land_parcels WHERE id = ?');
    const findByKitta = db.prepare('SELECT * FROM land_parcels WHERE sabik_ward = ? AND sabik_kitta_no = ?');
    const insertStmt = db.prepare(`
      INSERT INTO land_parcels (
        sabik_ward, sabik_kitta_no, map_sheet_no, owner_name_ne, owner_name_en, phone,
        land_type, original_area_sqm, original_area_rapd, original_area_bkd,
        deduction_pct, returned_area_sqm, returned_area_rapd, returned_area_bkd,
        new_block_no, new_plot_no, new_kitta_no, road_width_m,
        lalpurja_status, lalpurja_no, remarks_ne, remarks_en, is_public_visible
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const updateStmt = db.prepare(`
      UPDATE land_parcels SET
        sabik_ward = ?, sabik_kitta_no = ?, map_sheet_no = ?, owner_name_ne = ?, owner_name_en = ?, phone = ?,
        land_type = ?, original_area_sqm = ?, original_area_rapd = ?, original_area_bkd = ?,
        deduction_pct = ?, returned_area_sqm = ?, returned_area_rapd = ?, returned_area_bkd = ?,
        new_block_no = ?, new_plot_no = ?, new_kitta_no = ?, road_width_m = ?,
        lalpurja_status = ?, lalpurja_no = ?, remarks_ne = ?, remarks_en = ?, is_public_visible = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `);

    const upsert = b.upsert !== false;

    db.exec('BEGIN;');
    try {
      rows.forEach((raw, idx) => {
        if (!raw || typeof raw !== 'object') {
          errors.push({ index: idx, error: 'Invalid row object' });
          return;
        }
        const kitta = NepalArea.toAsciiDigits(String(raw.sabik_kitta_no || '')).trim();
        const ownerNe = String(raw.owner_name_ne || raw.owner_name_en || '').trim();
        if (!kitta || !ownerNe) {
          errors.push({ index: idx, error: 'sabik_kitta_no and owner_name_ne (or owner_name_en) are required' });
          return;
        }
        const ward = NepalArea.toAsciiDigits(String(raw.sabik_ward || '10')).trim() || '10';
        let existing = null;
        if (upsert) {
          existing = raw.id ? findById.get(Number(raw.id)) : findByKitta.get(ward, kitta);
        }
        const p = normalizeParcelData({ ...raw, sabik_ward: ward, sabik_kitta_no: kitta, owner_name_ne: ownerNe }, existing);
        if (existing) {
          updateStmt.run(
            p.sabik_ward, p.sabik_kitta_no, p.map_sheet_no, p.owner_name_ne, p.owner_name_en, p.phone,
            p.land_type, p.original_area_sqm, p.original_area_rapd, p.original_area_bkd,
            p.deduction_pct, p.returned_area_sqm, p.returned_area_rapd, p.returned_area_bkd,
            p.new_block_no, p.new_plot_no, p.new_kitta_no, p.road_width_m,
            p.lalpurja_status, p.lalpurja_no, p.remarks_ne, p.remarks_en, p.is_public_visible,
            existing.id
          );
          updated += 1;
        } else {
          insertStmt.run(
            p.sabik_ward, p.sabik_kitta_no, p.map_sheet_no, p.owner_name_ne, p.owner_name_en, p.phone,
            p.land_type, p.original_area_sqm, p.original_area_rapd, p.original_area_bkd,
            p.deduction_pct, p.returned_area_sqm, p.returned_area_rapd, p.returned_area_bkd,
            p.new_block_no, p.new_plot_no, p.new_kitta_no, p.road_width_m,
            p.lalpurja_status, p.lalpurja_no, p.remarks_ne, p.remarks_en, p.is_public_visible
          );
          inserted += 1;
        }
      });
      db.exec('COMMIT;');
    } catch (txErr) {
      try { db.exec('ROLLBACK;'); } catch (_) {}
      throw txErr;
    }

    res.status(201).json({ ok: true, inserted, updated, total: inserted + updated, errors });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Bulk parcel import failed' });
  }
});

router.post('/parcels', (req, res) => {
  try {
    const b = req.body || {};
    const kitta = NepalArea.toAsciiDigits(String(b.sabik_kitta_no || '')).trim();
    const ownerNe = String(b.owner_name_ne || b.owner_name_en || '').trim();
    if (!kitta || !ownerNe) {
      return res.status(400).json({ ok: false, error: 'sabik_kitta_no and owner_name_ne (or owner_name_en) are required' });
    }
    const p = normalizeParcelData({ ...b, sabik_kitta_no: kitta, owner_name_ne: ownerNe }, null);
    const resDb = run(
      `INSERT INTO land_parcels (
        sabik_ward, sabik_kitta_no, map_sheet_no, owner_name_ne, owner_name_en, phone,
        land_type, original_area_sqm, original_area_rapd, original_area_bkd,
        deduction_pct, returned_area_sqm, returned_area_rapd, returned_area_bkd,
        new_block_no, new_plot_no, new_kitta_no, road_width_m,
        lalpurja_status, lalpurja_no, remarks_ne, remarks_en, is_public_visible
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        p.sabik_ward, p.sabik_kitta_no, p.map_sheet_no, p.owner_name_ne, p.owner_name_en, p.phone,
        p.land_type, p.original_area_sqm, p.original_area_rapd, p.original_area_bkd,
        p.deduction_pct, p.returned_area_sqm, p.returned_area_rapd, p.returned_area_bkd,
        p.new_block_no, p.new_plot_no, p.new_kitta_no, p.road_width_m,
        p.lalpurja_status, p.lalpurja_no, p.remarks_ne, p.remarks_en, p.is_public_visible
      ]
    );
    res.status(201).json({ ok: true, parcel: get('SELECT * FROM land_parcels WHERE id = ?', [Number(resDb.lastInsertRowid)]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to create parcel' });
  }
});

router.put('/parcels/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM land_parcels WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Parcel not found' });
    const p = normalizeParcelData(req.body || {}, existing);
    run(
      `UPDATE land_parcels SET
        sabik_ward = ?, sabik_kitta_no = ?, map_sheet_no = ?, owner_name_ne = ?, owner_name_en = ?, phone = ?,
        land_type = ?, original_area_sqm = ?, original_area_rapd = ?, original_area_bkd = ?,
        deduction_pct = ?, returned_area_sqm = ?, returned_area_rapd = ?, returned_area_bkd = ?,
        new_block_no = ?, new_plot_no = ?, new_kitta_no = ?, road_width_m = ?,
        lalpurja_status = ?, lalpurja_no = ?, remarks_ne = ?, remarks_en = ?, is_public_visible = ?,
        updated_at = datetime('now')
       WHERE id = ?`,
      [
        p.sabik_ward, p.sabik_kitta_no, p.map_sheet_no, p.owner_name_ne, p.owner_name_en, p.phone,
        p.land_type, p.original_area_sqm, p.original_area_rapd, p.original_area_bkd,
        p.deduction_pct, p.returned_area_sqm, p.returned_area_rapd, p.returned_area_bkd,
        p.new_block_no, p.new_plot_no, p.new_kitta_no, p.road_width_m,
        p.lalpurja_status, p.lalpurja_no, p.remarks_ne, p.remarks_en, p.is_public_visible,
        id
      ]
    );
    res.json({ ok: true, parcel: get('SELECT * FROM land_parcels WHERE id = ?', [id]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update parcel' });
  }
});

router.delete('/parcels/:id', (req, res) => {
  try {
    const result = run('DELETE FROM land_parcels WHERE id = ?', [Number(req.params.id)]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Parcel not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete parcel' });
  }
});

// ======================== FINANCIAL RECORDS ========================
router.get('/financials', (req, res) => {
  try {
    const financials = all('SELECT * FROM financial_records ORDER BY sort_order ASC, id ASC');
    res.json({ ok: true, financials });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load financial records' });
  }
});

router.post('/financials', (req, res) => {
  try {
    const b = req.body || {};
    const titleNe = String(b.title_ne || b.title_en || '').trim();
    const titleEn = String(b.title_en || b.title_ne || '').trim();
    if (!titleNe && !titleEn) {
      return res.status(400).json({ ok: false, error: 'title_ne or title_en is required' });
    }
    const maxRow = get('SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM financial_records');
    const sortOrder = b.sort_order !== undefined && b.sort_order !== '' ? Number(b.sort_order) : Number(maxRow?.max_sort || 0) + 1;
    const resDb = run(
      `INSERT INTO financial_records (
        record_type, title_ne, title_en, fiscal_year_bs, category_ne, category_en,
        planned_amount_npr, actual_amount_npr, percentage, status_ne, status_en,
        remarks_ne, remarks_en, is_visible, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sanitizeCategory(b.record_type, 'funding_source'),
        titleNe, titleEn,
        String(b.fiscal_year_bs || '').trim(),
        String(b.category_ne || '').trim(), String(b.category_en || '').trim(),
        Number(b.planned_amount_npr || 0), Number(b.actual_amount_npr || 0),
        Number(b.percentage || 0),
        String(b.status_ne || '').trim(), String(b.status_en || '').trim(),
        String(b.remarks_ne || '').trim(), String(b.remarks_en || '').trim(),
        b.is_visible !== undefined ? toBoolInt(b.is_visible, 1) : 1,
        sortOrder
      ]
    );
    const created = get('SELECT * FROM financial_records WHERE id = ?', [Number(resDb.lastInsertRowid)]);
    res.status(201).json({ ok: true, record: created, financial: created });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to create financial record' });
  }
});

router.put('/financials/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM financial_records WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Financial record not found' });
    const b = req.body || {};
    run(
      `UPDATE financial_records SET
        record_type = ?, title_ne = ?, title_en = ?, fiscal_year_bs = ?,
        category_ne = ?, category_en = ?, planned_amount_npr = ?, actual_amount_npr = ?,
        percentage = ?, status_ne = ?, status_en = ?, remarks_ne = ?, remarks_en = ?,
        is_visible = ?, sort_order = ?
       WHERE id = ?`,
      [
        b.record_type !== undefined ? sanitizeCategory(b.record_type, existing.record_type) : existing.record_type,
        b.title_ne !== undefined ? b.title_ne : existing.title_ne,
        b.title_en !== undefined ? b.title_en : existing.title_en,
        b.fiscal_year_bs !== undefined ? b.fiscal_year_bs : existing.fiscal_year_bs,
        b.category_ne !== undefined ? b.category_ne : existing.category_ne,
        b.category_en !== undefined ? b.category_en : existing.category_en,
        b.planned_amount_npr !== undefined ? Number(b.planned_amount_npr || 0) : existing.planned_amount_npr,
        b.actual_amount_npr !== undefined ? Number(b.actual_amount_npr || 0) : existing.actual_amount_npr,
        b.percentage !== undefined ? Number(b.percentage || 0) : existing.percentage,
        b.status_ne !== undefined ? b.status_ne : existing.status_ne,
        b.status_en !== undefined ? b.status_en : existing.status_en,
        b.remarks_ne !== undefined ? b.remarks_ne : existing.remarks_ne,
        b.remarks_en !== undefined ? b.remarks_en : existing.remarks_en,
        b.is_visible !== undefined ? toBoolInt(b.is_visible, existing.is_visible) : existing.is_visible,
        b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
        id
      ]
    );
    const updated = get('SELECT * FROM financial_records WHERE id = ?', [id]);
    res.json({ ok: true, record: updated, financial: updated });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update financial record' });
  }
});

router.delete('/financials/:id', (req, res) => {
  try {
    const result = run('DELETE FROM financial_records WHERE id = ?', [Number(req.params.id)]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Financial record not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete financial record' });
  }
});

// ======================== CONTRIBUTION RULES ========================
router.get('/contribution-rules', (req, res) => {
  try {
    const rules = all('SELECT * FROM contribution_rules ORDER BY sort_order ASC, id ASC');
    res.json({ ok: true, rules });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load contribution rules' });
  }
});

router.post('/contribution-rules', (req, res) => {
  try {
    const b = req.body || {};
    const nameNe = String(b.rule_name_ne || b.rule_name_en || '').trim();
    const nameEn = String(b.rule_name_en || b.rule_name_ne || '').trim();
    if (!nameNe && !nameEn) {
      return res.status(400).json({ ok: false, error: 'rule_name_ne or rule_name_en is required' });
    }
    const maxRow = get('SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM contribution_rules');
    const sortOrder = b.sort_order !== undefined && b.sort_order !== '' ? Number(b.sort_order) : Number(maxRow?.max_sort || 0) + 1;
    const resDb = run(
      `INSERT INTO contribution_rules (
        rule_name_ne, rule_name_en, road_width_m, plot_size_range_ne, plot_size_range_en,
        deduction_pct, description_ne, description_en, is_visible, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nameNe, nameEn,
        String(b.road_width_m || '').trim(),
        String(b.plot_size_range_ne || '').trim(), String(b.plot_size_range_en || '').trim(),
        Number(b.deduction_pct || 0),
        String(b.description_ne || '').trim(), String(b.description_en || '').trim(),
        b.is_visible !== undefined ? toBoolInt(b.is_visible, 1) : 1,
        sortOrder
      ]
    );
    res.status(201).json({ ok: true, rule: get('SELECT * FROM contribution_rules WHERE id = ?', [Number(resDb.lastInsertRowid)]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to create contribution rule' });
  }
});

router.put('/contribution-rules/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM contribution_rules WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Contribution rule not found' });
    const b = req.body || {};
    run(
      `UPDATE contribution_rules SET
        rule_name_ne = ?, rule_name_en = ?, road_width_m = ?,
        plot_size_range_ne = ?, plot_size_range_en = ?, deduction_pct = ?,
        description_ne = ?, description_en = ?, is_visible = ?, sort_order = ?
       WHERE id = ?`,
      [
        b.rule_name_ne !== undefined ? b.rule_name_ne : existing.rule_name_ne,
        b.rule_name_en !== undefined ? b.rule_name_en : existing.rule_name_en,
        b.road_width_m !== undefined ? b.road_width_m : existing.road_width_m,
        b.plot_size_range_ne !== undefined ? b.plot_size_range_ne : existing.plot_size_range_ne,
        b.plot_size_range_en !== undefined ? b.plot_size_range_en : existing.plot_size_range_en,
        b.deduction_pct !== undefined ? Number(b.deduction_pct || 0) : existing.deduction_pct,
        b.description_ne !== undefined ? b.description_ne : existing.description_ne,
        b.description_en !== undefined ? b.description_en : existing.description_en,
        b.is_visible !== undefined ? toBoolInt(b.is_visible, existing.is_visible) : existing.is_visible,
        b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
        id
      ]
    );
    res.json({ ok: true, rule: get('SELECT * FROM contribution_rules WHERE id = ?', [id]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update contribution rule' });
  }
});

router.delete('/contribution-rules/:id', (req, res) => {
  try {
    const result = run('DELETE FROM contribution_rules WHERE id = ?', [Number(req.params.id)]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Contribution rule not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete contribution rule' });
  }
});

// ======================== CUSTOM SECTIONS & ENTRIES ========================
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

router.get('/custom-sections', (req, res) => {
  try {
    const sections = all('SELECT * FROM custom_sections ORDER BY sort_order ASC, id ASC');
    const entries = all('SELECT * FROM custom_entries ORDER BY sort_order ASC, id ASC');
    const byId = {};
    for (const e of entries) {
      if (!byId[e.section_id]) byId[e.section_id] = [];
      byId[e.section_id].push(e);
    }
    res.json({ ok: true, sections: sections.map((s) => formatCustomSection(s, byId)) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load custom sections' });
  }
});

router.post('/custom-sections', (req, res) => {
  try {
    const b = req.body || {};
    const titleNe = String(b.title_ne || b.title_en || '').trim();
    const titleEn = String(b.title_en || b.title_ne || '').trim();
    if (!titleNe && !titleEn) {
      return res.status(400).json({ ok: false, error: 'title_ne or title_en is required' });
    }
    let slug = toSlug(b.slug || titleEn || titleNe, 'section');
    if (get('SELECT id FROM custom_sections WHERE slug = ?', [slug])) {
      slug = `${slug}-${Date.now()}`;
    }
    let columnsJson = '[]';
    if (Array.isArray(b.columns)) {
      columnsJson = JSON.stringify(b.columns);
    } else if (typeof b.columns_json === 'string') {
      columnsJson = JSON.stringify(safeJsonParse(b.columns_json, []));
    }
    const maxRow = get('SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM custom_sections');
    const sortOrder = b.sort_order !== undefined && b.sort_order !== '' ? Number(b.sort_order) : Number(maxRow?.max_sort || 0) + 1;

    const resDb = run(
      `INSERT INTO custom_sections (
        slug, title_ne, title_en, description_ne, description_en,
        target_page, display_style, columns_json, is_visible, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
    const section = get('SELECT * FROM custom_sections WHERE id = ?', [Number(resDb.lastInsertRowid)]);
    res.status(201).json({ ok: true, section: formatCustomSection(section, {}) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to create custom section' });
  }
});

router.put('/custom-sections/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM custom_sections WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Custom section not found' });
    const b = req.body || {};
    let slug = existing.slug;
    if (b.slug !== undefined && String(b.slug).trim() !== '') {
      const nextSlug = toSlug(b.slug, 'section');
      if (nextSlug !== existing.slug && get('SELECT id FROM custom_sections WHERE slug = ? AND id != ?', [nextSlug, id])) {
        return res.status(409).json({ ok: false, error: 'Slug already in use' });
      }
      slug = nextSlug;
    }
    let columnsJson = existing.columns_json;
    if (Array.isArray(b.columns)) {
      columnsJson = JSON.stringify(b.columns);
    } else if (b.columns_json !== undefined) {
      columnsJson = typeof b.columns_json === 'string'
        ? JSON.stringify(safeJsonParse(b.columns_json, []))
        : JSON.stringify(b.columns_json || []);
    }

    run(
      `UPDATE custom_sections SET
        slug = ?, title_ne = ?, title_en = ?, description_ne = ?, description_en = ?,
        target_page = ?, display_style = ?, columns_json = ?, is_visible = ?, sort_order = ?
       WHERE id = ?`,
      [
        slug,
        b.title_ne !== undefined ? b.title_ne : existing.title_ne,
        b.title_en !== undefined ? b.title_en : existing.title_en,
        b.description_ne !== undefined ? b.description_ne : existing.description_ne,
        b.description_en !== undefined ? b.description_en : existing.description_en,
        b.target_page !== undefined ? sanitizeCategory(b.target_page, existing.target_page) : existing.target_page,
        b.display_style !== undefined ? sanitizeCategory(b.display_style, existing.display_style) : existing.display_style,
        columnsJson,
        b.is_visible !== undefined ? toBoolInt(b.is_visible, existing.is_visible) : existing.is_visible,
        b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
        id
      ]
    );
    const updated = get('SELECT * FROM custom_sections WHERE id = ?', [id]);
    const entries = all('SELECT * FROM custom_entries WHERE section_id = ? ORDER BY sort_order ASC, id ASC', [id]);
    res.json({ ok: true, section: formatCustomSection(updated, { [id]: entries }) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update custom section' });
  }
});

router.delete('/custom-sections/:id', (req, res) => {
  try {
    const result = run('DELETE FROM custom_sections WHERE id = ?', [Number(req.params.id)]);
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Custom section not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete custom section' });
  }
});

router.post('/custom-sections/:id/entries', (req, res) => {
  try {
    const sectionId = Number(req.params.id);
    const section = get('SELECT id FROM custom_sections WHERE id = ?', [sectionId]);
    if (!section) return res.status(404).json({ ok: false, error: 'Custom section not found' });
    const b = req.body || {};
    let dataJson = '{}';
    if (b.data && typeof b.data === 'object') {
      dataJson = JSON.stringify(b.data);
    } else if (typeof b.data_json === 'string') {
      dataJson = JSON.stringify(safeJsonParse(b.data_json, {}));
    }
    const maxRow = get('SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM custom_entries WHERE section_id = ?', [sectionId]);
    const sortOrder = b.sort_order !== undefined && b.sort_order !== '' ? Number(b.sort_order) : Number(maxRow?.max_sort || 0) + 1;
    const resDb = run(
      `INSERT INTO custom_entries (section_id, data_json, is_visible, sort_order) VALUES (?, ?, ?, ?)`,
      [sectionId, dataJson, b.is_visible !== undefined ? toBoolInt(b.is_visible, 1) : 1, sortOrder]
    );
    const entry = get('SELECT * FROM custom_entries WHERE id = ?', [Number(resDb.lastInsertRowid)]);
    res.status(201).json({ ok: true, entry: { ...entry, data: safeJsonParse(entry.data_json, {}) } });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to create custom entry' });
  }
});

router.put('/custom-sections/:id/entries/:entryId', (req, res) => {
  try {
    const sectionId = Number(req.params.id);
    const entryId = Number(req.params.entryId);
    const existing = get('SELECT * FROM custom_entries WHERE id = ? AND section_id = ?', [entryId, sectionId]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Custom entry not found' });
    const b = req.body || {};
    let dataJson = existing.data_json;
    if (b.data && typeof b.data === 'object') {
      dataJson = JSON.stringify(b.data);
    } else if (b.data_json !== undefined) {
      dataJson = typeof b.data_json === 'string'
        ? JSON.stringify(safeJsonParse(b.data_json, {}))
        : JSON.stringify(b.data_json || {});
    }
    run(
      `UPDATE custom_entries SET data_json = ?, is_visible = ?, sort_order = ? WHERE id = ? AND section_id = ?`,
      [
        dataJson,
        b.is_visible !== undefined ? toBoolInt(b.is_visible, existing.is_visible) : existing.is_visible,
        b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
        entryId, sectionId
      ]
    );
    const entry = get('SELECT * FROM custom_entries WHERE id = ?', [entryId]);
    res.json({ ok: true, entry: { ...entry, data: safeJsonParse(entry.data_json, {}) } });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update custom entry' });
  }
});

router.delete('/custom-sections/:id/entries/:entryId', (req, res) => {
  try {
    const result = run(
      'DELETE FROM custom_entries WHERE id = ? AND section_id = ?',
      [Number(req.params.entryId), Number(req.params.id)]
    );
    if (!result.changes) return res.status(404).json({ ok: false, error: 'Custom entry not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete custom entry' });
  }
});

// ======================== SETTINGS (ADMIN ONLY) ========================
router.get('/settings', requireAdmin, (req, res) => {
  try {
    const rows = all('SELECT key, value_ne, value_en, updated_at FROM site_settings ORDER BY key ASC');
    const settings = {};
    for (const r of rows) {
      settings[r.key] = { ne: r.value_ne, en: r.value_en };
    }
    res.json({ ok: true, settings, rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load settings' });
  }
});

router.put('/settings', requireAdmin, (req, res) => {
  try {
    const b = req.body || {};
    const upsert = (key, valNe, valEn) => {
      run(
        `INSERT INTO site_settings (key, value_ne, value_en, updated_at)
         VALUES (?, ?, ?, datetime('now'))
         ON CONFLICT(key) DO UPDATE SET value_ne = excluded.value_ne, value_en = excluded.value_en, updated_at = datetime('now')`,
        [String(key).trim(), String(valNe ?? ''), String(valEn ?? '')]
      );
    };

    if (b.key) {
      upsert(b.key, b.value_ne ?? b.ne ?? '', b.value_en ?? b.en ?? '');
    } else if (Array.isArray(b.settings)) {
      for (const item of b.settings) {
        if (item && item.key) {
          upsert(item.key, item.value_ne ?? item.ne ?? '', item.value_en ?? item.en ?? '');
        }
      }
    } else if (b.settings && typeof b.settings === 'object') {
      for (const [k, v] of Object.entries(b.settings)) {
        if (v && typeof v === 'object') {
          upsert(k, v.value_ne ?? v.ne ?? '', v.value_en ?? v.en ?? '');
        }
      }
    } else {
      return res.status(400).json({ ok: false, error: 'Provide { key, value_ne, value_en } or { settings }' });
    }

    const rows = all('SELECT key, value_ne, value_en FROM site_settings');
    const settings = {};
    for (const r of rows) settings[r.key] = { ne: r.value_ne, en: r.value_en };
    res.json({ ok: true, settings });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to update settings' });
  }
});

module.exports = router;
