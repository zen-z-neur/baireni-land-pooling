const express = require('express');
const { all, get, run, getDisplayConfig } = require('../db/database');
const NepalArea = require('../public/js/nepal-area');

const router = express.Router();

function safeJsonParse(str, fallback) {
  try {
    const val = JSON.parse(str);
    return val !== null && val !== undefined ? val : fallback;
  } catch (_) {
    return fallback;
  }
}

function getPublicCustomSections(targetPage) {
  let sections;
  if (targetPage && targetPage !== 'all') {
    sections = all(
      'SELECT * FROM custom_sections WHERE is_visible = 1 AND target_page = ? ORDER BY sort_order ASC, id ASC',
      [String(targetPage).trim()]
    );
  } else {
    sections = all('SELECT * FROM custom_sections WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC');
  }
  if (!sections.length) return [];
  const entries = all('SELECT * FROM custom_entries WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC');
  const bySection = {};
  for (const e of entries) {
    if (!bySection[e.section_id]) bySection[e.section_id] = [];
    bySection[e.section_id].push({
      ...e,
      data: safeJsonParse(e.data_json, {})
    });
  }
  return sections.map((s) => ({
    ...s,
    columns: safeJsonParse(s.columns_json, []),
    entries: bySection[s.id] || []
  }));
}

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
    const displayConfig = getDisplayConfig();
    const projectProfile = get('SELECT * FROM project_profile WHERE id = 1') || null;
    const stats = all('SELECT * FROM core_stats ORDER BY sort_order ASC, id ASC');
    const landUse = all('SELECT * FROM land_use WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC');
    const infrastructure = all('SELECT * FROM infrastructure ORDER BY sort_order ASC, id ASC');
    const workflow = all('SELECT * FROM workflow_steps ORDER BY step_no ASC');
    const progressSummary = all(`SELECT * FROM progress_items WHERE item_type = 'summary' ORDER BY sort_order ASC, id ASC`);
    const featuredNotices = all(`SELECT * FROM notices WHERE is_published = 1 ORDER BY is_featured DESC, id ASC LIMIT 6`);
    const tickerNotices = all(`SELECT id, title_ne, title_en, date_bs, tag_ne, tag_en FROM notices WHERE is_published = 1 AND is_ticker = 1 ORDER BY id ASC`);
    const featuredDocuments = all(`SELECT * FROM documents WHERE category IN ('report', 'publication', 'map') ORDER BY is_featured DESC, sort_order ASC, id ASC LIMIT 6`);
    const featuredGallery = all(`SELECT * FROM gallery_photos ORDER BY is_featured DESC, sort_order ASC, id ASC LIMIT 8`);
    const committees = getCommitteesWithMembers();
    const keyContacts = all(`SELECT * FROM committee_members WHERE is_key_contact = 1 ORDER BY committee_id DESC, sort_order ASC`);
    const financials = all('SELECT * FROM financial_records WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC');
    const contributionRules = all('SELECT * FROM contribution_rules WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC');
    const customSections = getPublicCustomSections();

    res.json({
      ok: true,
      settings,
      displayConfig,
      projectProfile,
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
      keyContacts,
      financials,
      contributionRules,
      customSections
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

// GET /api/public/parcels/lookup
router.get('/parcels/lookup', (req, res) => {
  try {
    const displayConfig = getDisplayConfig();
    if (!displayConfig.show_parcel_lookup) {
      return res.json({ ok: true, enabled: false, parcels: [] });
    }

    const kitta = NepalArea.toAsciiDigits(String(req.query.kitta || '')).trim();
    const sheet = NepalArea.toAsciiDigits(String(req.query.sheet || '')).trim();
    const plot = NepalArea.toAsciiDigits(String(req.query.plot || '')).trim();
    const owner = String(req.query.owner || '').trim();

    if (!kitta && !sheet && !plot && !owner) {
      return res.json({ ok: true, enabled: true, parcels: [] });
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
    const rows = all(sql, params);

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

    res.json({ ok: true, enabled: true, parcels });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to look up parcels' });
  }
});

// GET /api/public/financials
router.get('/financials', (req, res) => {
  try {
    const financials = all('SELECT * FROM financial_records WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC');
    const projectProfile = get('SELECT id, total_cost_npr, municipal_seed_pct, tdf_loan_pct, federal_grant_npr, sales_plots_count FROM project_profile WHERE id = 1') || null;
    res.json({ ok: true, financials, projectProfile });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load financial records' });
  }
});

// GET /api/public/contribution-rules
router.get('/contribution-rules', (req, res) => {
  try {
    const rules = all('SELECT * FROM contribution_rules WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC');
    res.json({ ok: true, rules });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load contribution rules' });
  }
});

// GET /api/public/custom-sections
router.get('/custom-sections', (req, res) => {
  try {
    const sections = getPublicCustomSections(req.query.page);
    res.json({ ok: true, sections });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load custom sections' });
  }
});

module.exports = router;
