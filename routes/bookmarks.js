const express = require('express');
const { all, get, run } = require('../db/database');
const { requireAuth } = require('./auth');

const router = express.Router();
router.use(requireAuth);

const VALID_TYPES = new Set(['notice', 'document', 'gallery']);

// GET /api/bookmarks
router.get('/', (req, res) => {
  try {
    const rows = all(
      'SELECT * FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC, id DESC',
      [req.user.id]
    );

    const bookmarks = rows.map(b => {
      let item = null;
      if (b.item_type === 'notice') {
        item = get('SELECT id, title_ne, title_en, summary_ne, summary_en, category, tag_ne, tag_en, date_bs FROM notices WHERE id = ?', [b.item_id]);
      } else if (b.item_type === 'document') {
        item = get('SELECT id, title_ne, title_en, description_ne, description_en, category, file_url, file_size, icon FROM documents WHERE id = ?', [b.item_id]);
      } else if (b.item_type === 'gallery') {
        item = get('SELECT id, title_ne, title_en, image_url, category FROM gallery_photos WHERE id = ?', [b.item_id]);
      }
      return {
        id: b.id,
        item_type: b.item_type,
        item_id: b.item_id,
        created_at: b.created_at,
        item: item || null
      };
    });

    res.json({ ok: true, bookmarks });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load bookmarks' });
  }
});

// POST /api/bookmarks
router.post('/', (req, res) => {
  try {
    const { item_type, item_id } = req.body || {};
    if (!VALID_TYPES.has(item_type) || !Number(item_id)) {
      return res.status(400).json({ ok: false, error: 'Valid item_type (notice|document|gallery) and item_id are required' });
    }
    const idNum = Number(item_id);
    run(
      'INSERT OR IGNORE INTO bookmarks (user_id, item_type, item_id) VALUES (?, ?, ?)',
      [req.user.id, item_type, idNum]
    );
    const bookmark = get(
      'SELECT * FROM bookmarks WHERE user_id = ? AND item_type = ? AND item_id = ?',
      [req.user.id, item_type, idNum]
    );
    res.status(201).json({ ok: true, bookmark });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to save bookmark' });
  }
});

// DELETE /api/bookmarks/:itemType/:itemId
router.delete('/:itemType/:itemId', (req, res) => {
  try {
    const { itemType, itemId } = req.params;
    if (!VALID_TYPES.has(itemType) || !Number(itemId)) {
      return res.status(400).json({ ok: false, error: 'Invalid bookmark parameters' });
    }
    run(
      'DELETE FROM bookmarks WHERE user_id = ? AND item_type = ? AND item_id = ?',
      [req.user.id, itemType, Number(itemId)]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to remove bookmark' });
  }
});

module.exports = router;
