// Vercel Serverless Function: מקבל תוכן מעמוד /admin/ ומפרסם אותו כקובץ בריפו (commit),
// ש-Vercel מפרסם ממנו אוטומטית.
// משתני סביבה ב-Vercel: ADMIN_PASSWORD, GITHUB_TOKEN (הרשאת Contents: write על הריפו הזה),
// ובאופן אופציונלי GITHUB_REPO (ברירת מחדל rafia22110/yam-lachaim) ו-GITHUB_BRANCH (main).
import crypto from 'node:crypto';

const REPO = process.env.GITHUB_REPO || 'rafia22110/yam-lachaim';
const BRANCH = process.env.GITHUB_BRANCH || 'main';
const GH = 'https://api.github.com';

// היכן התוכן מוצג באתר: בלוג / אגף חינוכי (תכנים) / אגף חינוכי (סרטונים)
const CATEGORY_BY_SECTION = {
  blog: ['פרשת השבוע', 'חגים ומועדים', 'הגות ומאמרים', 'דעה', 'כללי'],
  edu: ['תוכן חינוכי'],
  'edu-videos': ['סרטון חינוכי'],
};
const RESERVED = new Set(['about', 'admin', 'api', 'blog', 'community', 'contact', 'education', 'hanukkah', 'wall', '404']);

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const q = (s) => JSON.stringify(String(s)); // מחרוזת YAML תקינה

function makeSlug(title) {
  const s = title
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 40)
    .replace(/-+$/g, '');
  return s && !RESERVED.has(s.toLowerCase()) ? s : `post-${Date.now()}`;
}

async function gh(path, opts = {}) {
  const r = await fetch(`${GH}/repos/${REPO}/${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      'User-Agent': 'yam-lachaim-admin',
      ...(opts.headers || {}),
    },
  });
  return r;
}

async function exists(path) {
  const r = await gh(`contents/${encodeURI(path)}?ref=${BRANCH}`);
  return r.status === 200;
}

async function put(path, contentB64, message) {
  const r = await gh(`contents/${encodeURI(path)}`, {
    method: 'PUT',
    body: JSON.stringify({ message, content: contentB64, branch: BRANCH }),
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(`GitHub ${r.status}: ${t.slice(0, 200)}`);
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST בלבד' });

  if (!process.env.ADMIN_PASSWORD || !process.env.GITHUB_TOKEN) {
    return res.status(500).json({ error: 'השרת עדיין לא הוגדר: חסרים ADMIN_PASSWORD או GITHUB_TOKEN ב-Vercel' });
  }
  const given = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!crypto.timingSafeEqual(sha(given), sha(process.env.ADMIN_PASSWORD))) {
    return res.status(401).json({ error: 'סיסמה שגויה' });
  }

  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const section = b.section;
    if (!CATEGORY_BY_SECTION[section]) return res.status(400).json({ error: 'מקום תצוגה לא מוכר' });

    const title = String(b.title || '').trim();
    if (title.length < 2 || title.length > 200) return res.status(400).json({ error: 'כותרת חסרה או ארוכה מדי' });

    const category = CATEGORY_BY_SECTION[section].includes(b.category) ? b.category : CATEGORY_BY_SECTION[section][0];

    const body = String(b.body || '').trim();
    if (body.length > 300000) return res.status(400).json({ error: 'הטקסט ארוך מדי' });

    const yt = String(b.youtube || '').trim();
    if (yt && !/^[\w-]{11}$/.test(yt)) return res.status(400).json({ error: 'מזהה יוטיוב לא תקין' });
    if (section === 'edu-videos' && !yt) return res.status(400).json({ error: 'בסרטון חייבים קישור יוטיוב' });
    if (!body && !yt) return res.status(400).json({ error: 'חסר טקסט' });

    const date = /^\d{4}-\d{2}-\d{2}$/.test(b.date || '')
      ? b.date
      : new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' });

    const pdf = String(b.pdf || '').trim();
    if (pdf && !/^https?:\/\//.test(pdf)) return res.status(400).json({ error: 'קישור קובץ חייב להתחיל ב-http' });

    // slug ייחודי
    let slug = makeSlug(title);
    let n = 2;
    const base = slug;
    while (await exists(`src/content/blog/${slug}.md`)) slug = `${base}-${n++}`;
    const slugTaken = slug !== base;

    // תמונת קאבר (אופציונלי): נשמרת תחת public/wp-content/uploads כמו שאר התמונות באתר
    let cover = '';
    if (b.image && typeof b.image.data === 'string') {
      if (b.image.data.length > 6_000_000) return res.status(400).json({ error: 'התמונה גדולה מדי' });
      const ext = b.image.ext === 'png' ? 'png' : b.image.ext === 'jpg' ? 'jpg' : 'webp';
      const ym = date.slice(0, 7).replace('-', '/');
      const rel = `wp-content/uploads/${ym}/${slug}-${Date.now().toString(36)}.${ext}`;
      await put(`public/${rel}`, b.image.data, `תמונה לפוסט: ${title}`);
      cover = `/${rel}`;
    }

    // בלי תמונה ראשית: תמונה ממוזערת של הסרטון (כדי שהכרטיס ברשימות לא יהיה ריק)
    if (!cover && yt) cover = `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`;

    const fm = [
      '---',
      `title: ${q(title)}`,
      `date: ${q(date)}`,
      `slug: ${q(slug)}`,
      `category: ${q(category)}`,
      `section: ${q(section)}`,
      `cover: ${q(cover)}`,
      'pages: []',
      `youtube: [${yt ? q(yt) : ''}]`,
      `pdf: [${pdf ? q(pdf) : ''}]`,
      'media: []',
      '---',
      '',
      body,
      '',
    ].join('\n');

    await put(`src/content/blog/${slug}.md`, Buffer.from(fm, 'utf8').toString('base64'), `פרסום: ${title}`);

    return res.status(200).json({ ok: true, slug, url: `/${encodeURI(slug)}/`, slugTaken });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
}
