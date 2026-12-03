const API_BASE = '/api';

/** Static snapshots for hosts without the Express API (e.g. Vercel). */
const STATIC_FALLBACKS = {
  '/sermons': '/data/public/sermons.json',
  '/events': '/data/public/events.json',
  '/staff': '/data/public/staff.json',
  '/service-times': '/data/public/service-times.json',
  '/announcements': '/data/public/announcements.json',
  '/homepage': '/data/public/homepage.json',
  '/homepage/ministries': '/data/public/homepage-ministries.json',
};

function staticFallbackPath(apiPath) {
  if (STATIC_FALLBACKS[apiPath]) return STATIC_FALLBACKS[apiPath];
  const slugMatch = apiPath.match(/^\/announcements\/slug\/([^/]+)$/);
  if (slugMatch) return null; // handled via announcements list below
  return null;
}

async function fetchPublic(apiPath) {
  try {
    const res = await fetch(`${API_BASE}${apiPath}`);
    if (res.ok) return res.json();
  } catch {
    /* fall through to static snapshot */
  }

  const slugMatch = apiPath.match(/^\/announcements\/slug\/([^/]+)$/);
  if (slugMatch) {
    const listRes = await fetch('/data/public/announcements.json');
    if (!listRes.ok) throw new Error(`Failed to load ${apiPath}`);
    const { announcements } = await listRes.json();
    const slug = decodeURIComponent(slugMatch[1]);
    const announcement = (announcements || []).find((a) => a.slug === slug);
    if (!announcement) throw new Error(`Failed to load ${apiPath}`);
    return { announcement };
  }

  const fallback = staticFallbackPath(apiPath);
  if (!fallback) throw new Error(`Failed to load ${apiPath}`);
  const res = await fetch(fallback);
  if (!res.ok) throw new Error(`Failed to load ${apiPath}`);
  return res.json();
}

function photoUrl(filename) {
  return filename ? `/uploads/${filename}` : null;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

function formatShortDate(dateStr) {
  if (!dateStr) return { month: '', day: '' };
  const date = new Date(dateStr + 'T00:00:00');
  return {
    month: date.toLocaleDateString('en-US', { month: 'short' }),
    day: date.getDate(),
  };
}

function esc(str) {
  const d = document.createElement('div');
  d.textContent = str ?? '';
  return d.innerHTML;
}

function getBasePath() {
  const path = window.location.pathname;
  if (path.includes('/blog/')) return '../';
  return '';
}

function getPostUrl(slug) {
  const inBlog = window.location.pathname.includes('/blog/');
  const prefix = inBlog ? '' : getBasePath() + 'blog/';
  return `${prefix}post.html?slug=${encodeURIComponent(slug)}`;
}

window.SiteAPI = { fetchPublic, photoUrl, formatDate, formatShortDate, esc, getBasePath, getPostUrl };
