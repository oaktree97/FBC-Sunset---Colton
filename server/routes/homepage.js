const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { exportPublicData } = require('../export-public');

const router = express.Router();

function getPhoto(id) {
  if (!id) return null;
  return db.prepare('SELECT * FROM photos WHERE id = ?').get(id) || null;
}

function refreshPublicSnapshot() {
  try {
    exportPublicData();
  } catch (err) {
    console.warn('Could not export public JSON snapshot', err.message);
  }
}

function nullId(value) {
  if (value === undefined || value === null || value === '') return null;
  return Number(value);
}

router.get('/', (_req, res) => {
  const homepage = db.prepare('SELECT * FROM homepage WHERE id = 1').get();
  res.json({
    homepage: homepage || {},
    featured_photo: getPhoto(homepage?.featured_photo_id),
    kids_photo: getPhoto(homepage?.kids_photo_id),
    students_photo: getPhoto(homepage?.students_photo_id),
  });
});

router.put('/', requireAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM homepage WHERE id = 1').get();
  const fields = [
    'hero_title', 'hero_subtitle', 'tagline', 'find_us_title', 'find_us_text',
    'ministries_title', 'ministries_intro', 'kids_title', 'kids_text',
    'students_title', 'students_text', 'address', 'phone', 'email',
    'giving_url', 'featured_photo_id', 'kids_photo_id', 'students_photo_id',
  ];

  const values = fields.map((f) => {
    if (f.endsWith('_photo_id')) {
      return req.body[f] !== undefined ? nullId(req.body[f]) : existing?.[f] ?? null;
    }
    return req.body[f] !== undefined ? req.body[f] : existing?.[f] ?? '';
  });

  if (existing) {
    db.prepare(
      `UPDATE homepage SET hero_title = ?, hero_subtitle = ?, tagline = ?,
       find_us_title = ?, find_us_text = ?, ministries_title = ?, ministries_intro = ?,
       kids_title = ?, kids_text = ?, students_title = ?, students_text = ?,
       address = ?, phone = ?, email = ?, giving_url = ?, featured_photo_id = ?,
       kids_photo_id = ?, students_photo_id = ?,
       updated_at = datetime('now') WHERE id = 1`
    ).run(...values);
  } else {
    db.prepare(
      `INSERT INTO homepage (id, hero_title, hero_subtitle, tagline, find_us_title,
       find_us_text, ministries_title, ministries_intro, kids_title, kids_text,
       students_title, students_text, address, phone, email, giving_url,
       featured_photo_id, kids_photo_id, students_photo_id, updated_at)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
    ).run(...values);
  }

  const homepage = db.prepare('SELECT * FROM homepage WHERE id = 1').get();
  refreshPublicSnapshot();
  res.json({
    homepage,
    featured_photo: getPhoto(homepage?.featured_photo_id),
    kids_photo: getPhoto(homepage?.kids_photo_id),
    students_photo: getPhoto(homepage?.students_photo_id),
  });
});

router.get('/ministries', (_req, res) => {
  const page = db.prepare('SELECT * FROM ministries_page WHERE id = 1').get();
  res.json({
    ministries: page || {},
    kids_photo: getPhoto(page?.kids_photo_id),
    students_photo: getPhoto(page?.students_photo_id),
  });
});

router.put('/ministries', requireAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM ministries_page WHERE id = 1').get();
  const fields = [
    'kids_title', 'kids_content', 'students_title', 'students_content',
    'contact_name', 'contact_note', 'kids_photo_id', 'students_photo_id',
  ];
  const values = fields.map((f) => {
    if (f.endsWith('_photo_id')) {
      return req.body[f] !== undefined ? nullId(req.body[f]) : existing?.[f] ?? null;
    }
    return req.body[f] !== undefined ? req.body[f] : existing?.[f] ?? '';
  });

  if (existing) {
    db.prepare(
      `UPDATE ministries_page SET kids_title = ?, kids_content = ?,
       students_title = ?, students_content = ?, contact_name = ?, contact_note = ?,
       kids_photo_id = ?, students_photo_id = ?
       WHERE id = 1`
    ).run(...values);
  } else {
    db.prepare(
      `INSERT INTO ministries_page (id, kids_title, kids_content, students_title,
       students_content, contact_name, contact_note, kids_photo_id, students_photo_id)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(...values);
  }

  const page = db.prepare('SELECT * FROM ministries_page WHERE id = 1').get();
  refreshPublicSnapshot();
  res.json({
    ministries: page,
    kids_photo: getPhoto(page?.kids_photo_id),
    students_photo: getPhoto(page?.students_photo_id),
  });
});

module.exports = router;
