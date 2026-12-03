/**
 * Write static JSON snapshots of public API data for hosts without Express
 * (e.g. Vercel static). Public pages fall back to these when /api fails.
 */
const fs = require('fs');
const path = require('path');
const db = require('./db');

const outDir = path.join(__dirname, '..', 'data', 'public');

function writeJson(name, data) {
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, name), JSON.stringify(data, null, 2) + '\n');
}

function exportPublicData() {
  const sermons = db
    .prepare('SELECT * FROM sermons ORDER BY sort_order ASC, sermon_date DESC, id DESC')
    .all();
  writeJson('sermons.json', { sermons });

  const today = new Date().toISOString().slice(0, 10);
  const events = db
    .prepare(
      `SELECT * FROM events WHERE event_date >= ? ORDER BY event_date ASC, event_time ASC`
    )
    .all(today);
  writeJson('events.json', { events });

  const staff = db
    .prepare(
      `SELECT s.*, p.filename AS photo_filename, p.alt_text AS photo_alt
       FROM staff s
       LEFT JOIN photos p ON p.id = s.photo_id
       ORDER BY s.is_elder ASC, s.sort_order ASC, s.id ASC`
    )
    .all();
  writeJson('staff.json', { staff });

  const service_times = db
    .prepare('SELECT * FROM service_times ORDER BY sort_order ASC, id ASC')
    .all();
  writeJson('service-times.json', { service_times });

  const announcements = db
    .prepare(
      `SELECT * FROM announcements WHERE published = 1
       ORDER BY published_at DESC, id DESC`
    )
    .all();
  writeJson('announcements.json', { announcements });

  const getPhoto = (id) =>
    id ? db.prepare('SELECT * FROM photos WHERE id = ?').get(id) || null : null;

  const homepage = db.prepare('SELECT * FROM homepage WHERE id = 1').get() || {};
  writeJson('homepage.json', {
    homepage,
    featured_photo: getPhoto(homepage.featured_photo_id),
    kids_photo: getPhoto(homepage.kids_photo_id),
    students_photo: getPhoto(homepage.students_photo_id),
  });

  const ministries = db.prepare('SELECT * FROM ministries_page WHERE id = 1').get() || {};
  writeJson('homepage-ministries.json', {
    ministries,
    kids_photo: getPhoto(ministries.kids_photo_id),
    students_photo: getPhoto(ministries.students_photo_id),
  });

  return outDir;
}

if (require.main === module) {
  const dir = exportPublicData();
  console.log(`Exported public JSON to ${dir}`);
}

module.exports = { exportPublicData };
