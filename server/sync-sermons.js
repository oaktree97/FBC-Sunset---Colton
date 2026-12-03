/**
 * Replace sermons table with videos from FBC Sunset YouTube channel.
 * Run with: node server/sync-sermons.js
 */
const db = require('./db');

const CHANNEL_URL = 'https://www.youtube.com/@fbcsunsettx8263';

const sermons = [
  { id: 'yFWJf1jOZCQ', title: 'ACTS 2 - THE SOUND & THE SPIRIT / Pastor Randall Templin' },
  { id: '2VzGkNlc-Is', title: 'Second Thought Podcast - week 2 - This Is My Story' },
  { id: 'hTrISqdtYgs', title: 'Second Thought Podcast - week 1 - The Word' },
  { id: '8HFQITRFGEc', title: 'A Powerful Name / Randall Templin' },
  { id: '-v34pnFo_Ac', title: 'How Do You Approach A Holy God? / Pastor Randall Templin' },
  { id: 'CFx-8-ifYU4', title: 'How Is Your Soul? / Pastor Randall Templin' },
  { id: 'C26XsUCVyPE', title: 'Until All Have Heard / Randall Templin' },
  { id: 'DS4RYbRtn-w', title: 'Dustin Dickinson / Perspective' },
  { id: '9YJ0DZHsE6Q', title: 'Today Is The Time / Eddie Cox' },
  { id: 'HrVGSAGTQR8', title: 'X occult member chasing after the heart of God!' },
  { id: 'V3Gxeq_PYxw', title: 'What Needs To Happen After Salvation / Severed' },
  { id: '1Cgcn0p3EOQ', title: 'A Wake Up Call To The Church! / The Beatitudes' },
  { id: '_pEF-C7piic', title: "The Role Of A Father! / Father's Day" },
  { id: 'oh7bs0066Xg', title: 'What Do I Need To Lay Down? / The Beatitudes' },
  { id: 'ttErBbfzm4s', title: 'WHO Is Peace? / The Beatitudes' },
  { id: '9t45x2rZ108', title: 'How can I keep myself pure? / The Beatitudes' },
  { id: 'xiEOizgZJPo', title: 'How Do I Show Mercy? / The Beatitudes' },
  { id: 'KHTSXByUGGE', title: "The Relationship Of Ruth And Naomi. / Mother's Day" },
  { id: 'EdDmcbtVF9w', title: 'How Can We Stay Hungry And Thirsty For Christ? / The Beatitudes' },
  { id: 'for_Y6pu5d8', title: 'Sober Judgment is the mindset of the meek. / The Beatitudes' },
  { id: 'fUKxdtqOqzw', title: 'How Do We Mourn As Christians? / The Beatitudes' },
  { id: 'fe2GX5X3oaI', title: 'Called To Live Authentically. / Guest Speaker Brian Brewer' },
  { id: 'gThIU5VYNVw', title: 'Jesus The Lamb. / Easter 2024' },
  { id: 'DJ1GlMLblYU', title: 'What Actually Happened To Jesus On The Cross? / Cross Examination' },
  { id: 'xglRMHL1o7w', title: 'Sunday 3-17-2024' },
  { id: 'IuCETGo0DZQ', title: 'Sunday 03-10-2024' },
  { id: 'Q-YuzfgkTZo', title: 'Sunday 3-3-2024' },
  { id: 'otoz7Q7caGA', title: 'Discerning Spirits - Discerning a Restless Spirit // SUNDAY 2/25/24' },
  { id: 'qo0tJh4Zxg0', title: 'Sunday 02-04-2024' },
  { id: 'bWjHklmb_6E', title: 'Build - week 5 ((Sunday 1-28-24)) - Randall Templin' },
];

db.exec('BEGIN');
try {
  db.prepare('DELETE FROM sermons').run();
  const insert = db.prepare(
    'INSERT INTO sermons (title, youtube_id, notes, sermon_date, sort_order) VALUES (?, ?, ?, ?, ?)'
  );
  sermons.forEach((s, i) => {
    insert.run(s.title, s.id, '', null, i);
  });
  db.exec('COMMIT');
  require('./export-public').exportPublicData();
  console.log(`Synced ${sermons.length} sermons from ${CHANNEL_URL}`);
} catch (e) {
  db.exec('ROLLBACK');
  throw e;
}
