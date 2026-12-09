const crypto = require('crypto');
const express = require('express');
const { all, get, run } = require('../db/discussions');

const router = express.Router();

const VALID_CATEGORIES = new Set([
  'landowner',
  'janapratinidhi',
  'sthaniya',
  'technical',
  'other'
]);

function parsePositiveInt(val) {
  const n = Number(val);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

function getLikerKey(req) {
  if (req.user && req.user.id) {
    return `user:${req.user.id}`;
  }

  const rawClientId =
    req.get('x-client-id') ||
    (req.cookies && (req.cookies.baireni_client_id || req.cookies.client_id)) ||
    (req.body && req.body.clientId) ||
    (req.query && req.query.clientId) ||
    '';

  const cleanClientId = String(rawClientId).trim().slice(0, 128);
  if (cleanClientId) {
    return `guest:${cleanClientId}`;
  }

  const ip =
    req.ip ||
    (req.headers && req.headers['x-forwarded-for']) ||
    (req.socket && req.socket.remoteAddress) ||
    'unknown';
  const ipHash = crypto.createHash('sha256').update(String(ip)).digest('hex').slice(0, 24);
  return `guest:ip_${ipHash}`;
}

function canUserDelete(req, commentUserId) {
  if (!req.user) return false;
  if (req.user.role === 'admin') return true;
  if (commentUserId != null && Number(req.user.id) === Number(commentUserId)) return true;
  return false;
}

function normalizeCategory(raw) {
  const val = String(raw || '').trim().toLowerCase();
  return VALID_CATEGORIES.has(val) ? val : '';
}

// GET /api/discussions/summary?ids=1,2,3
router.get('/summary', (req, res) => {
  try {
    const rawIds = String((req.query && req.query.ids) || '');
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
      return res.json({ ok: true, summary: {} });
    }

    const placeholders = ids.map(() => '?').join(',');
    const likerKey = getLikerKey(req);

    const likeRows = all(
      `SELECT notice_id, COUNT(*) AS cnt FROM news_likes WHERE notice_id IN (${placeholders}) GROUP BY notice_id`,
      ids
    );
    const commentRows = all(
      `SELECT notice_id, COUNT(*) AS cnt FROM news_comments WHERE is_deleted = 0 AND notice_id IN (${placeholders}) GROUP BY notice_id`,
      ids
    );
    const shareRows = all(
      `SELECT notice_id, COUNT(*) AS cnt FROM news_shares WHERE notice_id IN (${placeholders}) GROUP BY notice_id`,
      ids
    );
    const myLikeRows = all(
      `SELECT notice_id FROM news_likes WHERE liker_key = ? AND notice_id IN (${placeholders})`,
      [likerKey, ...ids]
    );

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

    res.json({ ok: true, summary });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load discussion summary' });
  }
});

// POST /api/discussions/comments/:commentId/like
router.post('/comments/:commentId/like', (req, res) => {
  try {
    const commentId = parsePositiveInt(req.params.commentId);
    if (!commentId) {
      return res.status(400).json({ ok: false, error: 'Invalid comment ID' });
    }

    const comment = get('SELECT id FROM news_comments WHERE id = ? AND is_deleted = 0', [commentId]);
    if (!comment) {
      return res.status(404).json({ ok: false, error: 'Comment not found' });
    }

    const likerKey = getLikerKey(req);
    const userId = req.user ? req.user.id : null;

    const existing = get(
      'SELECT id FROM comment_likes WHERE comment_id = ? AND liker_key = ?',
      [commentId, likerKey]
    );

    let liked = false;
    if (existing) {
      run('DELETE FROM comment_likes WHERE comment_id = ? AND liker_key = ?', [commentId, likerKey]);
      liked = false;
    } else {
      run(
        'INSERT OR IGNORE INTO comment_likes (comment_id, liker_key, user_id, created_at) VALUES (?, ?, ?, ?)',
        [commentId, likerKey, userId, new Date().toISOString()]
      );
      liked = true;
    }

    const countRow = get('SELECT COUNT(*) AS cnt FROM comment_likes WHERE comment_id = ?', [commentId]);
    res.json({ ok: true, liked, likes: Number(countRow ? countRow.cnt : 0) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to toggle comment like' });
  }
});

// DELETE /api/discussions/comments/:commentId
router.delete('/comments/:commentId', (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ ok: false, error: 'Authentication required' });
    }

    const commentId = parsePositiveInt(req.params.commentId);
    if (!commentId) {
      return res.status(400).json({ ok: false, error: 'Invalid comment ID' });
    }

    const comment = get('SELECT id, user_id FROM news_comments WHERE id = ? AND is_deleted = 0', [commentId]);
    if (!comment) {
      return res.status(404).json({ ok: false, error: 'Comment not found' });
    }

    if (!canUserDelete(req, comment.user_id)) {
      return res.status(403).json({ ok: false, error: 'Not authorized to delete this comment' });
    }

    // ON DELETE CASCADE removes child replies and associated comment_likes
    run('DELETE FROM news_comments WHERE id = ?', [commentId]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to delete comment' });
  }
});

// GET /api/discussions/:noticeId
router.get('/:noticeId', (req, res) => {
  try {
    const noticeId = parsePositiveInt(req.params.noticeId);
    if (!noticeId) {
      return res.status(400).json({ ok: false, error: 'Invalid notice ID' });
    }

    const likerKey = getLikerKey(req);

    const likesRow = get('SELECT COUNT(*) AS cnt FROM news_likes WHERE notice_id = ?', [noticeId]);
    const sharesRow = get('SELECT COUNT(*) AS cnt FROM news_shares WHERE notice_id = ?', [noticeId]);
    const myLikeRow = get(
      'SELECT id FROM news_likes WHERE notice_id = ? AND liker_key = ?',
      [noticeId, likerKey]
    );

    const rows = all(
      `SELECT id, notice_id, parent_id, user_id, author_name, author_category, body, created_at
       FROM news_comments
       WHERE notice_id = ? AND is_deleted = 0
       ORDER BY created_at ASC, id ASC`,
      [noticeId]
    );

    const commentLikeRows = all(
      `SELECT cl.comment_id, COUNT(*) AS cnt
       FROM comment_likes cl
       JOIN news_comments nc ON nc.id = cl.comment_id
       WHERE nc.notice_id = ? AND nc.is_deleted = 0
       GROUP BY cl.comment_id`,
      [noticeId]
    );
    const myCommentLikeRows = all(
      `SELECT cl.comment_id
       FROM comment_likes cl
       JOIN news_comments nc ON nc.id = cl.comment_id
       WHERE nc.notice_id = ? AND nc.is_deleted = 0 AND cl.liker_key = ?`,
      [noticeId, likerKey]
    );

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
        canDelete: canUserDelete(req, row.user_id)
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
        // Walk up to root top-level comment so reply-to-reply is never orphaned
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

    // Show newest top-level comments first while keeping replies chronological
    topLevel.reverse();

    res.json({
      ok: true,
      noticeId,
      likes: Number(likesRow ? likesRow.cnt : 0),
      shares: Number(sharesRow ? sharesRow.cnt : 0),
      likedByMe: Boolean(myLikeRow),
      totalComments: formatted.length,
      comments: topLevel
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load discussions' });
  }
});

// POST /api/discussions/:noticeId/comments
router.post('/:noticeId/comments', (req, res) => {
  try {
    const noticeId = parsePositiveInt(req.params.noticeId);
    if (!noticeId) {
      return res.status(400).json({ ok: false, error: 'Invalid notice ID' });
    }

    const { body, parent_id, author_name, author_category } = req.body || {};
    const cleanBody = String(body || '').trim();
    if (!cleanBody) {
      return res.status(400).json({ ok: false, error: 'Comment text is required' });
    }
    if (cleanBody.length > 2000) {
      return res.status(400).json({ ok: false, error: 'Comment must be 2000 characters or fewer' });
    }

    let userId = null;
    let finalAuthorName = '';
    let finalAuthorCategory = '';

    if (req.user) {
      userId = Number(req.user.id);
      finalAuthorName = String(req.user.full_name || req.user.name || '').trim() || 'User';
      finalAuthorCategory = normalizeCategory(req.user.user_category || author_category);
    } else {
      finalAuthorName = String(author_name || '').trim();
      if (finalAuthorName.length < 2) {
        return res.status(400).json({ ok: false, error: 'Author name must be at least 2 characters' });
      }
      if (finalAuthorName.length > 100) {
        finalAuthorName = finalAuthorName.slice(0, 100);
      }
      finalAuthorCategory = normalizeCategory(author_category);
    }

    let parentId = null;
    if (parent_id !== undefined && parent_id !== null && parent_id !== '') {
      parentId = parsePositiveInt(parent_id);
      if (!parentId) {
        return res.status(400).json({ ok: false, error: 'Invalid parent_id' });
      }
      const parent = get(
        'SELECT id, notice_id FROM news_comments WHERE id = ? AND is_deleted = 0',
        [parentId]
      );
      if (!parent || Number(parent.notice_id) !== noticeId) {
        return res.status(400).json({ ok: false, error: 'Parent comment not found for this notice' });
      }
    }

    const now = new Date().toISOString();
    const result = run(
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
      canDelete: canUserDelete(req, userId)
    };
    if (parentId === null) {
      comment.replies = [];
    }

    res.status(201).json({ ok: true, comment });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to post comment' });
  }
});

// POST /api/discussions/:noticeId/like
router.post('/:noticeId/like', (req, res) => {
  try {
    const noticeId = parsePositiveInt(req.params.noticeId);
    if (!noticeId) {
      return res.status(400).json({ ok: false, error: 'Invalid notice ID' });
    }

    const likerKey = getLikerKey(req);
    const userId = req.user ? req.user.id : null;

    const existing = get(
      'SELECT id FROM news_likes WHERE notice_id = ? AND liker_key = ?',
      [noticeId, likerKey]
    );

    let liked = false;
    if (existing) {
      run('DELETE FROM news_likes WHERE notice_id = ? AND liker_key = ?', [noticeId, likerKey]);
      liked = false;
    } else {
      run(
        'INSERT OR IGNORE INTO news_likes (notice_id, liker_key, user_id, created_at) VALUES (?, ?, ?, ?)',
        [noticeId, likerKey, userId, new Date().toISOString()]
      );
      liked = true;
    }

    const countRow = get('SELECT COUNT(*) AS cnt FROM news_likes WHERE notice_id = ?', [noticeId]);
    res.json({ ok: true, liked, likes: Number(countRow ? countRow.cnt : 0) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to toggle like' });
  }
});

// POST /api/discussions/:noticeId/share
router.post('/:noticeId/share', (req, res) => {
  try {
    const noticeId = parsePositiveInt(req.params.noticeId);
    if (!noticeId) {
      return res.status(400).json({ ok: false, error: 'Invalid notice ID' });
    }

    const rawPlatform = req.body && req.body.platform ? String(req.body.platform) : 'link';
    const platform = rawPlatform.trim().toLowerCase().slice(0, 32) || 'link';
    const userId = req.user ? req.user.id : null;

    run(
      'INSERT INTO news_shares (notice_id, platform, user_id, created_at) VALUES (?, ?, ?, ?)',
      [noticeId, platform, userId, new Date().toISOString()]
    );

    const countRow = get('SELECT COUNT(*) AS cnt FROM news_shares WHERE notice_id = ?', [noticeId]);
    res.json({ ok: true, shares: Number(countRow ? countRow.cnt : 0) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to record share' });
  }
});

module.exports = router;
