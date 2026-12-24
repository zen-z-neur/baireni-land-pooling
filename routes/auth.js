const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const { get, run } = require('../db/database');

const router = express.Router();
const COOKIE_NAME = 'baireni_session';
const SESSION_DAYS = 7;
const VALID_USER_CATEGORIES = ['landowner', 'janapratinidhi', 'sthaniya', 'technical', 'other'];

function normalizeUserCategory(val) {
  const normalized = String(val || '').trim().toLowerCase();
  return VALID_USER_CATEGORIES.includes(normalized) ? normalized : 'sthaniya';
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

function createSession(res, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  run('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)', [token, userId, expiresAt]);
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
    path: '/'
  });
  return token;
}

function attachUser(req, res, next) {
  try {
    const token = req.cookies && req.cookies[COOKIE_NAME];
    if (!token) {
      req.user = null;
      return next();
    }
    const row = get(
      `SELECT u.*, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`,
      [token]
    );
    if (!row || !row.is_active || new Date(row.expires_at).getTime() < Date.now()) {
      run('DELETE FROM sessions WHERE token = ?', [token]);
      res.clearCookie(COOKIE_NAME, { path: '/' });
      req.user = null;
      return next();
    }
    req.user = sanitizeUser(row);
    req.sessionToken = token;
    next();
  } catch (err) {
    req.user = null;
    next();
  }
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ ok: false, error: 'Authentication required' });
  }
  next();
}

function requireStaff(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ ok: false, error: 'Authentication required' });
  }
  if (req.user.role !== 'admin' && req.user.role !== 'officer') {
    return res.status(403).json({ ok: false, error: 'Staff access required' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ ok: false, error: 'Authentication required' });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({ ok: false, error: 'Admin access required' });
  }
  next();
}

// POST /api/auth/register
router.post('/register', (req, res) => {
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
      land_notes = ''
    } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ ok: false, error: 'Name, email, and password are required' });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    if (String(password).length < 6) {
      return res.status(400).json({ ok: false, error: 'Password must be at least 6 characters' });
    }
    const existing = get('SELECT id FROM users WHERE lower(email) = ?', [normalizedEmail]);
    if (existing) {
      return res.status(409).json({ ok: false, error: 'An account with this email already exists' });
    }
    const validCategory = normalizeUserCategory(user_category);
    const cleanLandKitta = String(land_kitta_no || '').trim();
    const cleanKitta = String(kitta_no || cleanLandKitta || '').trim();
    const hash = bcrypt.hashSync(String(password), 10);
    const result = run(
      `INSERT INTO users (
        name, email, password_hash, phone, ward_no, kitta_no,
        user_category, land_kitta_no, land_area, land_ward_tole, lalpurja_no, land_notes,
        role, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'user', 1)`,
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
        String(land_notes || '').trim()
      ]
    );
    const userId = Number(result.lastInsertRowid);
    createSession(res, userId);
    const user = get('SELECT * FROM users WHERE id = ?', [userId]);
    res.status(201).json({ ok: true, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ ok: false, error: 'Email and password are required' });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const user = get('SELECT * FROM users WHERE lower(email) = ?', [normalizedEmail]);
    if (!user || !bcrypt.compareSync(String(password), user.password_hash)) {
      return res.status(401).json({ ok: false, error: 'Invalid email or password' });
    }
    if (!user.is_active) {
      return res.status(403).json({ ok: false, error: 'Account is disabled' });
    }
    createSession(res, user.id);
    res.json({ ok: true, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Login failed' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  try {
    const token = req.cookies && req.cookies[COOKIE_NAME];
    if (token) {
      run('DELETE FROM sessions WHERE token = ?', [token]);
    }
    res.clearCookie(COOKIE_NAME, { path: '/' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Logout failed' });
  }
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  res.json({ ok: true, user: req.user || null });
});

// PUT /api/auth/profile
router.put('/profile', requireAuth, (req, res) => {
  try {
    const existing = get('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'User not found' });
    }
    const b = req.body || {};
    const name = b.name !== undefined ? String(b.name).trim() : existing.name;
    if (!name) {
      return res.status(400).json({ ok: false, error: 'Name is required' });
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

    run(
      `UPDATE users
       SET name = ?, phone = ?, ward_no = ?, kitta_no = ?,
           user_category = ?, land_kitta_no = ?, land_area = ?,
           land_ward_tole = ?, lalpurja_no = ?, land_notes = ?,
           updated_at = datetime('now')
       WHERE id = ?`,
      [
        name, phone, wardNo, kittaNo,
        userCategory, landKittaNo, landArea,
        landWardTole, lalpurjaNo, landNotes,
        req.user.id
      ]
    );
    const updated = get('SELECT * FROM users WHERE id = ?', [req.user.id]);
    res.json({ ok: true, user: sanitizeUser(updated) });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Profile update failed' });
  }
});

// PUT /api/auth/password
router.put('/password', requireAuth, (req, res) => {
  try {
    const { current_password, new_password } = req.body || {};
    if (!current_password || !new_password) {
      return res.status(400).json({ ok: false, error: 'Current and new password are required' });
    }
    if (String(new_password).length < 6) {
      return res.status(400).json({ ok: false, error: 'New password must be at least 6 characters' });
    }
    const user = get('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!bcrypt.compareSync(String(current_password), user.password_hash)) {
      return res.status(400).json({ ok: false, error: 'Current password is incorrect' });
    }
    const newHash = bcrypt.hashSync(String(new_password), 10);
    run(`UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`, [newHash, req.user.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Password update failed' });
  }
});

module.exports = {
  router,
  attachUser,
  requireAuth,
  requireStaff,
  requireAdmin,
  sanitizeUser,
  VALID_USER_CATEGORIES,
  normalizeUserCategory
};
