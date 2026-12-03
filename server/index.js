import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  connect, query, transaction, dbKind, DEFAULT_LANDING,
  parseReference, hashPassword, verifyPassword,
} from './db.js';
import { migrateBible, registerBible } from './bible.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || '0.0.0.0'; // 0.0.0.0 so phones on the same Wi-Fi can connect
const SESSION_DAYS = 7;

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '5mb' }));

// CORS for the Android app (Capacitor serves the bundle from http://localhost).
// Auth uses a Bearer token (no cookies), so a permissive origin is safe.
app.use('/api', (req, res, next) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const str = (v, max = 5000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const int = (v, def, min, max) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
};
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

// ---------- Row mappers (DB snake_case -> the shapes the frontend already uses) ----------
const toCategory = (r) => ({
  id: r.id, name: r.name, description: r.description, icon: r.icon, tagline: r.tagline,
  color: r.color, isActive: r.is_active, sortOrder: r.sort_order,
  verseCount: r.verse_count ?? undefined,
  dateAdded: r.created_at, lastModified: r.updated_at,
});
const toVerse = (r) => ({
  id: r.id, categoryId: r.category_id, category: r.category_name, book: r.book,
  chapter: r.chapter, verse: r.verse, reference: r.reference, text: r.text,
  reflection: r.reflection, meanTime: r.mean_time, isActive: r.is_active,
  dateAdded: r.created_at, lastModified: r.updated_at,
});
const toLanding = (r) => ({
  title: r.title, subtitle: r.subtitle, mission: r.mission, lightMeaning: r.light_meaning,
  refugeMeaning: r.refuge_meaning, ctaText: r.cta_text, isActive: true,
  ...(r.config && typeof r.config === 'object' ? r.config : {}),
});

// Keep only plain JSON (objects/arrays/strings/numbers/booleans), bounded in size and depth.
function cleanConfig(v, depth = 0) {
  if (depth > 5) return undefined;
  if (typeof v === 'string') return v.slice(0, 5000);
  if (typeof v === 'number' || typeof v === 'boolean') return v;
  if (Array.isArray(v)) return v.slice(0, 50).map((x) => cleanConfig(x, depth + 1)).filter((x) => x !== undefined);
  if (v && typeof v === 'object') {
    const out = {};
    for (const [k, x] of Object.entries(v).slice(0, 60)) {
      if (k === '__proto__' || k === 'constructor') continue;
      const c = cleanConfig(x, depth + 1);
      if (c !== undefined) out[k.slice(0, 60)] = c;
    }
    return out;
  }
  return undefined;
}
const CORE_KEYS = new Set(['title', 'subtitle', 'mission', 'lightMeaning', 'refugeMeaning', 'ctaText', 'isActive', 'id']);

const VERSE_SELECT = `
  select v.*, c.name as category_name
  from verses v join categories c on c.id = v.category_id`;

// ---------- Auth ----------
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

async function requireAdmin(req, _res, next) {
  try {
    const token = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
    if (!token) throw new HttpError(401, 'Not signed in');
    const { rows } = await query(
      `select a.id, a.email from sessions s join admins a on a.id = s.admin_id
       where s.token_hash = $1 and s.expires_at > now()`,
      [sha256(token)]
    );
    if (!rows[0]) throw new HttpError(401, 'Session expired, please sign in again');
    req.admin = rows[0];
    req.tokenHash = sha256(token);
    next();
  } catch (e) { next(e); }
}

// Tiny in-memory brute-force guard for login
const attempts = new Map();
function loginGuard(req) {
  const key = req.ip;
  const now = Date.now();
  const a = attempts.get(key) || { n: 0, reset: now + 15 * 60_000 };
  if (now > a.reset) { a.n = 0; a.reset = now + 15 * 60_000; }
  a.n++;
  attempts.set(key, a);
  if (a.n > 10) throw new HttpError(429, 'Too many login attempts. Try again in a few minutes.');
}

app.post('/api/auth/login', wrap(async (req, res) => {
  loginGuard(req);
  const email = str(req.body?.email, 200).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const { rows } = await query('select * from admins where email = $1', [email]);
  if (!rows[0] || !verifyPassword(password, rows[0].password_hash)) {
    throw new HttpError(401, 'Invalid email or password');
  }
  attempts.delete(req.ip);
  const token = crypto.randomBytes(32).toString('hex');
  await query(
    `insert into sessions (token_hash, admin_id, expires_at) values ($1, $2, now() + ($3 || ' days')::interval)`,
    [sha256(token), rows[0].id, String(SESSION_DAYS)]
  );
  await query('update admins set last_login_at = now() where id = $1', [rows[0].id]);
  await query('delete from sessions where expires_at < now()');
  res.json({ token, email: rows[0].email });
}));

app.get('/api/auth/me', requireAdmin, (req, res) => res.json({ email: req.admin.email }));

app.post('/api/auth/logout', requireAdmin, wrap(async (req, res) => {
  await query('delete from sessions where token_hash = $1', [req.tokenHash]);
  res.json({ ok: true });
}));

app.put('/api/auth/password', requireAdmin, wrap(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof newPassword !== 'string' || newPassword.length < 8) {
    throw new HttpError(400, 'New password must be at least 8 characters');
  }
  const { rows } = await query('select password_hash from admins where id = $1', [req.admin.id]);
  if (!verifyPassword(String(currentPassword || ''), rows[0].password_hash)) {
    throw new HttpError(400, 'Current password is incorrect');
  }
  await query('update admins set password_hash = $1 where id = $2', [hashPassword(newPassword), req.admin.id]);
  // Sign out every other device
  await query('delete from sessions where admin_id = $1 and token_hash <> $2', [req.admin.id, req.tokenHash]);
  res.json({ ok: true });
}));

// ---------- Public ----------
app.get('/api/health', wrap(async (_req, res) => {
  await query('select 1');
  res.json({ ok: true, db: dbKind.split(' ')[0] });
}));

// Active categories with their active verses — same shape as lib/data.ts
app.get('/api/categories', wrap(async (_req, res) => {
  const { rows: cats } = await query(
    'select * from categories where is_active order by sort_order, created_at'
  );
  const { rows: verses } = await query(
    `select category_id, text, reference, reflection from verses
     where is_active order by created_at, reference`
  );
  const byCat = new Map(cats.map((c) => [c.id, []]));
  for (const v of verses) {
    byCat.get(v.category_id)?.push({ text: v.text, reference: v.reference, reflection: v.reflection || undefined });
  }
  res.json(cats.map((c) => ({
    id: c.id, name: c.name, icon: c.icon, tagline: c.tagline,
    description: c.description, color: c.color, verses: byCat.get(c.id),
  })));
}));

app.get('/api/landing', wrap(async (_req, res) => {
  const { rows } = await query('select * from landing_content where id = 1');
  res.json(rows[0] ? toLanding(rows[0]) : { ...DEFAULT_LANDING, isActive: true });
}));

app.post('/api/views', wrap(async (req, res) => {
  const p = str(req.body?.path, 300);
  if (p) await query('insert into page_views (path, category) values ($1, $2)', [p, str(req.body?.category, 200) || null]);
  res.status(204).end();
}));

// ---------- Admin: everything below needs a session ----------
const admin = express.Router();
admin.use(requireAdmin);

admin.get('/stats', wrap(async (_req, res) => {
  const [v, c, rv, rc, views, top] = await Promise.all([
    query('select count(*)::int as n from verses'),
    query('select count(*)::int as n from categories'),
    query(`${VERSE_SELECT} order by v.created_at desc limit 5`),
    query('select * from categories order by created_at desc limit 5'),
    query(`select count(*)::int as total,
                  count(*) filter (where created_at > now() - interval '7 days')::int as week,
                  count(*) filter (where created_at > now() - interval '1 day')::int as today
           from page_views`),
    query(`select category as name, count(*)::int as views from page_views
           where category is not null group by category order by views desc limit 5`),
  ]);
  res.json({
    totalVerses: v.rows[0].n,
    totalCategories: c.rows[0].n,
    recentVerses: rv.rows.map(toVerse),
    recentCategories: rc.rows.map(toCategory),
    views: views.rows[0],
    topCategories: top.rows,
  });
}));

// Categories
function categoryInput(body) {
  const name = str(body?.name, 120);
  if (!name) throw new HttpError(400, 'Category name is required');
  return {
    name,
    description: str(body?.description),
    icon: str(body?.icon, 16) || '📖',
    tagline: str(body?.tagline, 300),
    color: str(body?.color, 100) || 'from-amber-400 to-orange-500',
    isActive: body?.isActive !== false,
  };
}
const uniqueMsg = (e, msg) => { if (e.code === '23505') throw new HttpError(409, msg); throw e; };

admin.get('/categories', wrap(async (_req, res) => {
  const { rows } = await query(
    `select c.*, (select count(*)::int from verses v where v.category_id = c.id) as verse_count
     from categories c order by c.sort_order, c.created_at`
  );
  res.json(rows.map(toCategory));
}));

admin.post('/categories', wrap(async (req, res) => {
  const c = categoryInput(req.body);
  const { rows } = await query(
    `insert into categories (name, description, icon, tagline, color, is_active, sort_order)
     values ($1, $2, $3, $4, $5, $6, (select coalesce(max(sort_order), -1) + 1 from categories))
     returning *`,
    [c.name, c.description, c.icon, c.tagline, c.color, c.isActive]
  ).catch((e) => uniqueMsg(e, 'A category with this name already exists'));
  res.status(201).json(toCategory(rows[0]));
}));

admin.put('/categories/:id', wrap(async (req, res) => {
  const c = categoryInput(req.body);
  const { rows } = await query(
    `update categories set name=$2, description=$3, icon=$4, tagline=$5, color=$6, is_active=$7, updated_at=now()
     where id = $1 returning *`,
    [req.params.id, c.name, c.description, c.icon, c.tagline, c.color, c.isActive]
  ).catch((e) => uniqueMsg(e, 'A category with this name already exists'));
  if (!rows[0]) throw new HttpError(404, 'Category not found');
  res.json(toCategory(rows[0]));
}));

admin.delete('/categories/:id', wrap(async (req, res) => {
  const { rows } = await query('delete from categories where id = $1 returning id', [req.params.id]);
  if (!rows[0]) throw new HttpError(404, 'Category not found');
  res.json({ ok: true });
}));

// Verses
async function verseInput(body) {
  const text = str(body?.text, 5000);
  if (!text) throw new HttpError(400, 'Verse text is required');
  const book = str(body?.book, 60);
  if (!book) throw new HttpError(400, 'Book is required');
  const chapter = int(body?.chapter, 1, 1, 200);
  const verse = int(body?.verse, 1, 1, 200);
  let categoryId = str(body?.categoryId, 60);
  if (!categoryId && body?.category) {
    const { rows } = await query('select id from categories where lower(name) = lower($1)', [str(body.category, 120)]);
    categoryId = rows[0]?.id;
  }
  if (!categoryId) throw new HttpError(400, 'Category is required');
  return {
    categoryId, book, chapter, verse, text,
    reference: str(body?.reference, 120) || `${book} ${chapter}:${verse}`,
    reflection: str(body?.reflection),
    meanTime: int(body?.meanTime, 3, 1, 120),
    isActive: body?.isActive !== false,
  };
}

admin.get('/verses', wrap(async (_req, res) => {
  const { rows } = await query(`${VERSE_SELECT} order by c.sort_order, v.created_at`);
  res.json(rows.map(toVerse));
}));

admin.post('/verses', wrap(async (req, res) => {
  const v = await verseInput(req.body);
  const { rows } = await query(
    `insert into verses (category_id, book, chapter, verse, reference, text, reflection, mean_time, is_active)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,
    [v.categoryId, v.book, v.chapter, v.verse, v.reference, v.text, v.reflection, v.meanTime, v.isActive]
  ).catch((e) => uniqueMsg(e, 'This verse already exists in that category'));
  const { rows: out } = await query(`${VERSE_SELECT} where v.id = $1`, [rows[0].id]);
  res.status(201).json(toVerse(out[0]));
}));

admin.put('/verses/:id', wrap(async (req, res) => {
  const v = await verseInput(req.body);
  const { rows } = await query(
    `update verses set category_id=$2, book=$3, chapter=$4, verse=$5, reference=$6, text=$7,
       reflection=$8, mean_time=$9, is_active=$10, updated_at=now()
     where id = $1 returning id`,
    [req.params.id, v.categoryId, v.book, v.chapter, v.verse, v.reference, v.text, v.reflection, v.meanTime, v.isActive]
  ).catch((e) => uniqueMsg(e, 'This verse already exists in that category'));
  if (!rows[0]) throw new HttpError(404, 'Verse not found');
  const { rows: out } = await query(`${VERSE_SELECT} where v.id = $1`, [rows[0].id]);
  res.json(toVerse(out[0]));
}));

admin.delete('/verses/:id', wrap(async (req, res) => {
  const { rows } = await query('delete from verses where id = $1 returning id', [req.params.id]);
  if (!rows[0]) throw new HttpError(404, 'Verse not found');
  res.json({ ok: true });
}));

// Admin accounts
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

admin.get('/admins', wrap(async (req, res) => {
  const { rows } = await query('select id, email, created_at, last_login_at from admins order by created_at');
  res.json(rows.map((r) => ({ id: r.id, email: r.email, createdAt: r.created_at, lastLoginAt: r.last_login_at, isYou: r.id === req.admin.id })));
}));

admin.post('/admins', wrap(async (req, res) => {
  const email = str(req.body?.email, 200).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!EMAIL_RE.test(email)) throw new HttpError(400, 'Enter a valid email address');
  if (password.length < 8) throw new HttpError(400, 'Password must be at least 8 characters');
  const { rows } = await query(
    'insert into admins (email, password_hash) values ($1, $2) returning id, email, created_at',
    [email, hashPassword(password)]
  ).catch((e) => uniqueMsg(e, 'An admin with this email already exists'));
  res.status(201).json({ id: rows[0].id, email: rows[0].email, createdAt: rows[0].created_at, lastLoginAt: null, isYou: false });
}));

admin.delete('/admins/:id', wrap(async (req, res) => {
  const id = int(req.params.id, 0, 0, 2 ** 31 - 1);
  if (id === req.admin.id) throw new HttpError(400, "You can't delete your own account while signed in");
  const { rows } = await query('delete from admins where id = $1 returning id', [id]);
  if (!rows[0]) throw new HttpError(404, 'Admin not found');
  res.json({ ok: true });
}));

// Landing content
admin.put('/landing', wrap(async (req, res) => {
  const b = req.body || {};
  const f = {
    title: str(b.title, 200), subtitle: str(b.subtitle, 500), mission: str(b.mission),
    lightMeaning: str(b.lightMeaning), refugeMeaning: str(b.refugeMeaning), ctaText: str(b.ctaText),
  };
  if (Object.values(f).some((x) => !x)) throw new HttpError(400, 'All landing page fields are required');
  const config = cleanConfig(Object.fromEntries(Object.entries(b).filter(([k]) => !CORE_KEYS.has(k)))) || {};
  const { rows } = await query(
    `update landing_content set title=$1, subtitle=$2, mission=$3, light_meaning=$4,
       refuge_meaning=$5, cta_text=$6, config=$7::jsonb, updated_at=now() where id = 1 returning *`,
    [f.title, f.subtitle, f.mission, f.lightMeaning, f.refugeMeaning, f.ctaText, JSON.stringify(config)]
  );
  res.json(toLanding(rows[0]));
}));

// Export / import (JSON backup; also accepts the old localStorage export format)
admin.get('/export', wrap(async (_req, res) => {
  const [c, v, l] = await Promise.all([
    query('select * from categories order by sort_order, created_at'),
    query(`${VERSE_SELECT} order by c.sort_order, v.created_at`),
    query('select * from landing_content where id = 1'),
  ]);
  res.json({
    exportedAt: new Date().toISOString(),
    categories: c.rows.map(toCategory),
    verses: v.rows.map(toVerse),
    landing: l.rows[0] ? toLanding(l.rows[0]) : null,
  });
}));

admin.post('/import', wrap(async (req, res) => {
  const cats = Array.isArray(req.body?.categories) ? req.body.categories : [];
  const verses = Array.isArray(req.body?.verses) ? req.body.verses : [];
  if (!cats.length && !verses.length) throw new HttpError(400, 'File has no categories or verses');
  const result = await transaction(async (q) => {
    let categories = 0, versesUpserted = 0, skipped = 0;
    for (const raw of cats) {
      const name = str(raw?.name, 120);
      if (!name) { skipped++; continue; }
      await q(
        `insert into categories (name, description, icon, tagline, color, is_active, sort_order)
         values ($1,$2,$3,$4,$5,$6,(select coalesce(max(sort_order), -1) + 1 from categories))
         on conflict (name) do update set description=excluded.description, icon=excluded.icon,
           tagline=excluded.tagline, color=excluded.color, is_active=excluded.is_active, updated_at=now()`,
        [name, str(raw.description), str(raw.icon, 16) || '📖', str(raw.tagline, 300),
         str(raw.color, 100) || 'from-amber-400 to-orange-500', raw.isActive !== false]
      );
      categories++;
    }
    for (const raw of verses) {
      const catName = str(raw?.category, 120);
      const text = str(raw?.text, 5000);
      const { rows } = await q('select id from categories where lower(name) = lower($1)', [catName]);
      if (!rows[0] || !text) { skipped++; continue; }
      const p = raw.book ? { book: str(raw.book, 60), chapter: int(raw.chapter, 1, 1, 200), verse: int(raw.verse, 1, 1, 200) }
                         : parseReference(raw.reference);
      const reference = str(raw.reference, 120) || `${p.book} ${p.chapter}:${p.verse}`;
      await q(
        `insert into verses (category_id, book, chapter, verse, reference, text, reflection, mean_time, is_active)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         on conflict (category_id, reference) do update set text=excluded.text, reflection=excluded.reflection,
           book=excluded.book, chapter=excluded.chapter, verse=excluded.verse,
           mean_time=excluded.mean_time, is_active=excluded.is_active, updated_at=now()`,
        [rows[0].id, p.book, p.chapter, p.verse, reference, text, str(raw.reflection),
         int(raw.meanTime, 3, 1, 120), raw.isActive !== false]
      );
      versesUpserted++;
    }
    return { categories, verses: versesUpserted, skipped };
  });
  res.json(result);
}));

registerBible(app, admin, { wrap, HttpError, str, toVerse });

app.use('/api/admin', admin);
app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Not found')));

// ---------- Serve the built frontend (npm run build) ----------
const dist = path.join(__dirname, '..', 'dist');
app.use(express.static(dist, { index: false, maxAge: '1h' }));
app.get(/.*/, (_req, res) => {
  const index = path.join(dist, 'index.html');
  // Checked per request, so a missing or mid-rebuild build never surfaces a raw file error
  if (!fs.existsSync(index)) {
    return res.status(503).type('text/plain').send('The app has not been built yet. Run "npm run build" and refresh this page.');
  }
  res.sendFile(index);
});

// ---------- Errors ----------
app.use((err, _req, res, _next) => {
  const status = err.status || (err.type === 'entity.parse.failed' ? 400 : 500);
  if (status >= 500) console.error(err);
  // Invalid uuid in a URL param -> treat as not found
  if (err.code === '22P02') return res.status(404).json({ error: 'Not found' });
  res.status(status).json({ error: status >= 500 ? 'Server error' : err.message });
});

function lanUrls(port) {
  return Object.values(os.networkInterfaces()).flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal)
    .map((i) => `http://${i.address}:${port}`);
}

try {
  await connect();
  await migrateBible();
} catch (e) {
  console.error(`\n✖ Could not connect to the database: ${e.message}`);
  if (process.env.DATABASE_URL) console.error('  Check DATABASE_URL in .env (user, password, host, port).');
  process.exit(1);
}

app.listen(PORT, HOST, () => {
  console.log(`\nLight & Refuge API  →  http://localhost:${PORT}   [db: ${dbKind}]`);
  if (fs.existsSync(path.join(dist, 'index.html'))) {
    for (const u of lanUrls(PORT)) console.log(`  On your phone (same Wi-Fi): ${u}`);
  }
});
