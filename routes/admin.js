const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const { all, get, run } = require('../db/database');
const { requireAdmin, sanitizeUser, normalizeUserCategory } = require('./auth');

const router = express.Router();
router.use(requireAdmin);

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
      progress_items: get('SELECT COUNT(*) AS c FROM progress_items').c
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
    const category = ['publication', 'legal', 'form', 'report', 'map'].includes(b.category) ? b.category : 'publication';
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
    const category = b.category && ['publication', 'legal', 'form', 'report', 'map'].includes(b.category)
      ? b.category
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
        String(b.category || 'site'),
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
        b.category !== undefined ? b.category : existing.category,
        b.is_featured !== undefined ? (b.is_featured ? 1 : 0) : existing.is_featured,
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
    const resDb = run(
      `INSERT INTO land_use (
        category_ne, category_en, percentage, area_sqm,
        area_ropani_ne, area_ropani_en, description_ne, description_en,
        color, icon, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        catNe,
        catEn,
        Number(b.percentage || 0),
        String(b.area_sqm || '0').trim(),
        String(b.area_ropani_ne || b.area_ropani_en || '').trim(),
        String(b.area_ropani_en || b.area_ropani_ne || '').trim(),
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
    run(
      `UPDATE land_use SET
        category_ne = ?, category_en = ?, percentage = ?, area_sqm = ?,
        area_ropani_ne = ?, area_ropani_en = ?, description_ne = ?, description_en = ?,
        color = ?, icon = ?, sort_order = ?
       WHERE id = ?`,
      [
        b.category_ne !== undefined ? b.category_ne : existing.category_ne,
        b.category_en !== undefined ? b.category_en : existing.category_en,
        b.percentage !== undefined ? Number(b.percentage) : existing.percentage,
        b.area_sqm !== undefined ? b.area_sqm : existing.area_sqm,
        b.area_ropani_ne !== undefined ? b.area_ropani_ne : existing.area_ropani_ne,
        b.area_ropani_en !== undefined ? b.area_ropani_en : existing.area_ropani_en,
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

// ======================== WORKFLOW ========================
router.get('/workflow', (req, res) => {
  try {
    res.json({ ok: true, workflow: all('SELECT * FROM workflow_steps ORDER BY step_no ASC') });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load workflow' });
  }
});

router.put('/workflow/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM workflow_steps WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'Workflow step not found' });
    const b = req.body || {};
    const status = b.status && ['completed', 'active', 'upcoming'].includes(b.status) ? b.status : existing.status;
    run(
      `UPDATE workflow_steps SET title_ne = ?, title_en = ?, description_ne = ?, description_en = ?, status = ? WHERE id = ?`,
      [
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

// ======================== USERS ========================
router.get('/users', (req, res) => {
  try {
    const rows = all('SELECT * FROM users ORDER BY id ASC');
    res.json({ ok: true, users: rows.map(sanitizeUser) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load users' });
  }
});

router.post('/users', (req, res) => {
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
      role = 'user'
    } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ ok: false, error: 'name, email, and password are required' });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    if (get('SELECT id FROM users WHERE lower(email) = ?', [normalizedEmail])) {
      return res.status(409).json({ ok: false, error: 'Email already registered' });
    }
    const validRole = role === 'admin' ? 'admin' : 'user';
    const validCategory = normalizeUserCategory(user_category);
    const cleanLandKitta = String(land_kitta_no || '').trim();
    const cleanKitta = String(kitta_no || cleanLandKitta || '').trim();
    const hash = bcrypt.hashSync(String(password), 10);
    const resDb = run(
      `INSERT INTO users (
        name, email, password_hash, phone, ward_no, kitta_no,
        user_category, land_kitta_no, land_area, land_ward_tole, lalpurja_no, land_notes,
        role, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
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
        validRole
      ]
    );
    const user = get('SELECT * FROM users WHERE id = ?', [Number(resDb.lastInsertRowid)]);
    res.status(201).json({ ok: true, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to create user' });
  }
});

router.put('/users/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = get('SELECT * FROM users WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ ok: false, error: 'User not found' });
    const b = req.body || {};
    const role = b.role === 'admin' || b.role === 'user' ? b.role : existing.role;
    const isActive = b.is_active !== undefined ? (b.is_active ? 1 : 0) : existing.is_active;

    if (existing.role === 'admin' && existing.is_active && (role !== 'admin' || !isActive)) {
      const adminCountRow = get(`SELECT COUNT(*) AS c FROM users WHERE role = 'admin' AND is_active = 1`);
      if (Number(adminCountRow ? adminCountRow.c : 0) <= 1) {
        return res.status(400).json({ ok: false, error: 'Cannot demote or disable the last active administrator account.' });
      }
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
         SET name = ?, phone = ?, ward_no = ?, kitta_no = ?,
             user_category = ?, land_kitta_no = ?, land_area = ?,
             land_ward_tole = ?, lalpurja_no = ?, land_notes = ?,
             role = ?, is_active = ?, password_hash = ?, updated_at = datetime('now')
         WHERE id = ?`,
        [
          b.name !== undefined ? b.name : existing.name,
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
         SET name = ?, phone = ?, ward_no = ?, kitta_no = ?,
             user_category = ?, land_kitta_no = ?, land_area = ?,
             land_ward_tole = ?, lalpurja_no = ?, land_notes = ?,
             role = ?, is_active = ?, updated_at = datetime('now')
         WHERE id = ?`,
        [
          b.name !== undefined ? b.name : existing.name,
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

// ======================== SETTINGS ========================
router.get('/settings', (req, res) => {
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

router.put('/settings', (req, res) => {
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
