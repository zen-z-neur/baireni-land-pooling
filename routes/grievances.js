const express = require('express');
const { all, get, run } = require('../db/database');
const { requireAuth } = require('./auth');

const router = express.Router();

function generateTicketNo() {
  const prefix = 'BLP-2083-';
  const row = get(
    `SELECT ticket_no FROM grievances WHERE ticket_no LIKE ? ORDER BY id DESC LIMIT 1`,
    [`${prefix}%`]
  );
  let nextSeq = 1;
  if (row && row.ticket_no) {
    const parts = row.ticket_no.split('-');
    const lastNum = parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(lastNum)) {
      nextSeq = lastNum + 1;
    }
  }
  return `${prefix}${String(nextSeq).padStart(4, '0')}`;
}

// POST /api/grievances (open to guests & logged-in users)
router.post('/', (req, res) => {
  try {
    const {
      full_name,
      phone,
      email = '',
      ward_no = '',
      kitta_no = '',
      category,
      subject,
      message
    } = req.body || {};

    if (!full_name || !phone || !category || !subject || !message) {
      return res.status(400).json({
        ok: false,
        error: 'full_name, phone, category, subject, and message are required'
      });
    }

    const ticketNo = generateTicketNo();
    const userId = req.user ? req.user.id : null;
    const finalEmail = String(email || (req.user ? req.user.email : '')).trim();

    const result = run(
      `INSERT INTO grievances (
        ticket_no, user_id, full_name, phone, email, ward_no, kitta_no,
        category, subject, message, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        ticketNo,
        userId,
        String(full_name).trim(),
        String(phone).trim(),
        finalEmail,
        String(ward_no).trim(),
        String(kitta_no).trim(),
        String(category).trim(),
        String(subject).trim(),
        String(message).trim()
      ]
    );

    const grievance = get('SELECT * FROM grievances WHERE id = ?', [Number(result.lastInsertRowid)]);
    res.status(201).json({ ok: true, grievance });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to submit grievance' });
  }
});

// GET /api/grievances/track/:ticketNo
router.get('/track/:ticketNo', (req, res) => {
  try {
    const ticketNo = String(req.params.ticketNo || '').trim().toUpperCase();
    if (!ticketNo) {
      return res.status(400).json({ ok: false, error: 'Ticket number is required' });
    }
    const row = get('SELECT * FROM grievances WHERE upper(ticket_no) = ?', [ticketNo]);
    if (!row) {
      return res.status(404).json({ ok: false, error: 'Ticket not found' });
    }
    res.json({
      ok: true,
      grievance: {
        id: row.id,
        ticket_no: row.ticket_no,
        full_name: row.full_name,
        ward_no: row.ward_no,
        kitta_no: row.kitta_no,
        category: row.category,
        subject: row.subject,
        message: row.message,
        status: row.status,
        admin_reply: row.admin_reply,
        replied_at: row.replied_at,
        created_at: row.created_at,
        updated_at: row.updated_at
      }
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to look up ticket' });
  }
});

// GET /api/grievances/mine (auth required)
router.get('/mine', requireAuth, (req, res) => {
  try {
    const grievances = all(
      `SELECT * FROM grievances
       WHERE user_id = ? OR (email != '' AND lower(email) = lower(?))
       ORDER BY id DESC`,
      [req.user.id, req.user.email]
    );
    res.json({ ok: true, grievances });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to load your grievances' });
  }
});

module.exports = router;
