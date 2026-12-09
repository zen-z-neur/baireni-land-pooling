const express = require('express');
const { all, get, run } = require('../db/database');

const router = express.Router();

function getSettingsMap() {
  const rows = all('SELECT key, value_ne, value_en FROM site_settings');
  const map = {};
  for (const r of rows) {
    map[r.key] = { ne: r.value_ne, en: r.value_en };
  }
  return map;
}

function getCommitteesWithMembers() {
  const committees = all('SELECT * FROM committees ORDER BY sort_order ASC, id ASC');
  const members = all('SELECT * FROM committee_members ORDER BY sort_order ASC, id ASC');
  const byCommittee = {};
  for (const m of members) {
    if (!byCommittee[m.committee_id]) byCommittee[m.committee_id] = [];
    byCommittee[m.committee_id].push(m);
  }
  return committees.map(c => ({
    ...c,
    members: byCommittee[c.id] || []
  }));
}

// GET /api/public/bootstrap
router.get('/bootstrap', (req, res) => {
  try {
    const settings = getSettingsMap();
    const stats = all('SELECT * FROM core_stats ORDER BY sort_order ASC, id ASC');
    const landUse = all('SELECT * FROM land_use ORDER BY sort_order ASC, id ASC');
    const infrastructure = all('SELECT * FROM infrastructure ORDER BY sort_order ASC, id ASC');
    const workflow = all('SELECT * FROM workflow_steps ORDER BY step_no ASC');
    const progressSummary = all(`SELECT * FROM progress_items WHERE item_type = 'summary' ORDER BY sort_order ASC, id ASC`);
    const featuredNotices = all(`SELECT * FROM notices WHERE is_published = 1 ORDER BY is_featured DESC, id ASC LIMIT 6`);
    const tickerNotices = all(`SELECT id, title_ne, title_en, date_bs, tag_ne, tag_en FROM notices WHERE is_published = 1 AND is_ticker = 1 ORDER BY id ASC`);
    const featuredDocuments = all(`SELECT * FROM documents WHERE category IN ('report', 'publication', 'map') ORDER BY is_featured DESC, sort_order ASC, id ASC LIMIT 6`);
    const featuredGallery = all(`SELECT * FROM gallery_photos ORDER BY is_featured DESC, sort_order ASC, id ASC LIMIT 8`);
    const committees = getCommitteesWithMembers();
    const keyContacts = all(`SELECT * FROM committee_members WHERE is_key_contact = 1 ORDER BY committee_id DESC, sort_order ASC`);

    res.json({
      ok: true,
      settings,
      stats,
      landUse,
      infrastructure,
      workflow,
      progressSummary,
      featuredNotices,
      tickerNotices,
      featuredDocuments,
      featuredGallery,
      committees,
      keyContacts
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load bootstrap data' });
  }
});

// GET /api/public/notices
router.get('/notices', (req, res) => {
  try {
    const { category, q, limit } = req.query;
    let sql = 'SELECT * FROM notices WHERE is_published = 1';
    const params = [];

    if (category && category !== 'all') {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (q && String(q).trim()) {
      const like = `%${String(q).trim()}%`;
      sql += ' AND (title_ne LIKE ? OR title_en LIKE ? OR content_ne LIKE ? OR content_en LIKE ?)';
      params.push(like, like, like, like);
    }
    sql += ' ORDER BY is_featured DESC, id DESC';
    if (limit && Number(limit) > 0) {
      sql += ' LIMIT ?';
      params.push(Number(limit));
    }
    const notices = all(sql, params);
    res.json({ ok: true, notices });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load notices' });
  }
});

// GET /api/public/documents
router.get('/documents', (req, res) => {
  try {
    const { category, q } = req.query;
    let sql = 'SELECT * FROM documents WHERE 1=1';
    const params = [];

    if (category && category !== 'all') {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (q && String(q).trim()) {
      const like = `%${String(q).trim()}%`;
      sql += ' AND (title_ne LIKE ? OR title_en LIKE ? OR description_ne LIKE ? OR description_en LIKE ?)';
      params.push(like, like, like, like);
    }
    sql += ' ORDER BY is_featured DESC, sort_order ASC, id DESC';
    const documents = all(sql, params);
    res.json({ ok: true, documents });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load documents' });
  }
});

// POST /api/public/documents/:id/download (optional download counter)
router.post('/documents/:id/download', (req, res) => {
  try {
    const id = Number(req.params.id);
    const doc = get('SELECT id, download_count FROM documents WHERE id = ?', [id]);
    if (!doc) return res.status(404).json({ ok: false, error: 'Document not found' });
    run('UPDATE documents SET download_count = download_count + 1 WHERE id = ?', [id]);
    res.json({ ok: true, download_count: doc.download_count + 1 });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to record download' });
  }
});

// GET /api/public/gallery
router.get('/gallery', (req, res) => {
  try {
    const { category, limit } = req.query;
    let sql = 'SELECT * FROM gallery_photos WHERE 1=1';
    const params = [];
    if (category && category !== 'all') {
      sql += ' AND category = ?';
      params.push(category);
    }
    sql += ' ORDER BY is_featured DESC, sort_order ASC, id DESC';
    if (limit && Number(limit) > 0) {
      sql += ' LIMIT ?';
      params.push(Number(limit));
    }
    const photos = all(sql, params);
    res.json({ ok: true, photos });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load gallery' });
  }
});

// GET /api/public/committees
router.get('/committees', (req, res) => {
  try {
    const committees = getCommitteesWithMembers();
    const keyContacts = all(`SELECT * FROM committee_members WHERE is_key_contact = 1 ORDER BY committee_id DESC, sort_order ASC`);
    res.json({ ok: true, committees, keyContacts });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load committees' });
  }
});

// GET /api/public/progress
router.get('/progress', (req, res) => {
  try {
    const items = all('SELECT * FROM progress_items ORDER BY sort_order ASC, id ASC');
    res.json({
      ok: true,
      summary: items.filter(i => i.item_type === 'summary'),
      indicators: items.filter(i => i.item_type === 'indicator'),
      specs: items.filter(i => i.item_type === 'spec'),
      contracts: items.filter(i => i.item_type === 'contract'),
      milestones: items.filter(i => i.item_type === 'milestone'),
      items
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load progress data' });
  }
});

module.exports = router;
