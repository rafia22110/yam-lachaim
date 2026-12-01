import fs from 'node:fs';
import path from 'node:path';

export const LEGACY_ORIGIN = 'https://tusbaai.com';
export const NAV = [
  { href: '/education/', label: 'אגף חינוכי' },
  { href: '/blog/', label: 'הגות ובלוג' },
  { href: '/wall/', label: 'קיר החיים' },
  { href: '/community/', label: 'קהילה' },
  { href: '/about/', label: 'על ים לחיים' },
];

const PUB = path.resolve('public');
const cache = new Map();
/** Resolve a legacy WordPress upload path: local webp > local file > tusbaai.com fallback. */
export function img(p) {
  if (!p) return '';
  if (/^https?:/.test(p)) return p;
  if (cache.has(p)) return cache.get(p);
  const rel = decodeURI(p).replace(/^\//, '');
  const webp = rel.replace(/\.(png|jpe?g)$/i, '.webp');
  let out = LEGACY_ORIGIN + p;
  if (fs.existsSync(path.join(PUB, webp))) out = '/' + encodeURI(webp);
  else if (fs.existsSync(path.join(PUB, rel))) out = p;
  cache.set(p, out);
  return out;
}

const posts = Object.values(import.meta.glob('/src/content/blog/*.md', { eager: true }));
export const allPosts = posts
  .map((m) => ({ ...m.frontmatter, Content: m.Content }))
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));
export const CATEGORIES = ['פרשת השבוע', 'חגים ומועדים', 'הגות ומאמרים', 'כללי'];
export const dateHe = (d) =>
  new Date(d).toLocaleDateString('he-IL', { year: 'numeric', month: 'long', day: 'numeric' });

// ---- קישורים חיצוניים (לעדכון) ----
export const LIBRARY_URL = 'https://tusbaai.com/';           // ארון הספרים באתר הישן
export const YOUTUBE_URL = 'https://www.youtube.com/';        // TODO: כתובת ערוץ היוטיוב של ים לחיים
export const CONTACT_EMAIL = '';                              // TODO: כתובת מייל ליצירת קשר
