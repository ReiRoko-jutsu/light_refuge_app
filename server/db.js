// Database layer.
// - DATABASE_URL set  -> real PostgreSQL (the database is created automatically if it doesn't exist)
// - DATABASE_URL unset -> PGlite (Postgres compiled to WASM, stored in ./data/pgdata), zero install
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let client;
export let dbKind = '';

export async function connect() {
  if (process.env.DATABASE_URL) {
    const { default: pg } = await import('pg');
    await ensureDatabaseExists(pg, process.env.DATABASE_URL);
    client = new pg.Pool({ connectionString: process.env.DATABASE_URL });
    await client.query('select 1');
    const url = new URL(process.env.DATABASE_URL);
    dbKind = `postgres (${url.hostname}:${url.port || 5432}${url.pathname})`;
  } else {
    const { PGlite } = await import('@electric-sql/pglite');
    const dir = process.env.PGLITE_DIR || path.join(__dirname, '..', 'data', 'pgdata');
    fs.mkdirSync(dir, { recursive: true }); // PGlite won't create missing parent folders
    client = new PGlite(dir);
    await client.waitReady;
    dbKind = `pglite (${dir})`;
  }
  await migrate();
  await seed();
}

// Both pg.Pool and PGlite return { rows } from query(sql, params)
export function query(sql, params = []) {
  return client.query(sql, params);
}

/** Run fn inside a transaction (works for both pg.Pool and PGlite). */
export async function transaction(fn) {
  if (client.transaction) {
    // PGlite
    return client.transaction((tx) => fn((sql, params = []) => tx.query(sql, params)));
  }
  const conn = await client.connect();
  try {
    await conn.query('begin');
    const result = await fn((sql, params = []) => conn.query(sql, params));
    await conn.query('commit');
    return result;
  } catch (e) {
    await conn.query('rollback');
    throw e;
  } finally {
    conn.release();
  }
}

async function ensureDatabaseExists(pg, connectionString) {
  const url = new URL(connectionString);
  const dbName = decodeURIComponent(url.pathname.slice(1));
  if (!dbName || dbName === 'postgres') return;
  url.pathname = '/postgres';
  const admin = new pg.Client({ connectionString: url.toString() });
  try {
    await admin.connect();
    const { rows } = await admin.query('select 1 from pg_database where datname = $1', [dbName]);
    if (rows.length === 0) {
      await admin.query(`create database "${dbName.replace(/"/g, '""')}"`);
      console.log(`Created database "${dbName}"`);
    }
  } catch (e) {
    // Not fatal: the user may lack CREATEDB but the database may already exist.
    if (e.code !== '42P04') console.warn(`Could not verify/create database "${dbName}": ${e.message}`);
  } finally {
    await admin.end().catch(() => {});
  }
}

async function migrate() {
  await query(`
    create table if not exists categories (
      id          uuid primary key default gen_random_uuid(),
      name        text not null unique,
      description text not null default '',
      icon        text not null default '📖',
      tagline     text not null default '',
      color       text not null default 'from-amber-400 to-orange-500',
      is_active   boolean not null default true,
      sort_order  int not null default 0,
      created_at  timestamptz not null default now(),
      updated_at  timestamptz not null default now()
    )`);

  await query(`
    create table if not exists verses (
      id          uuid primary key default gen_random_uuid(),
      category_id uuid not null references categories(id) on delete cascade,
      book        text not null,
      chapter     int  not null default 1 check (chapter > 0),
      verse       int  not null default 1 check (verse > 0),
      reference   text not null,
      text        text not null,
      reflection  text not null default '',
      mean_time   int  not null default 3 check (mean_time between 1 and 120),
      is_active   boolean not null default true,
      created_at  timestamptz not null default now(),
      updated_at  timestamptz not null default now(),
      unique (category_id, reference)
    )`);
  await query(`create index if not exists verses_category on verses (category_id)`);

  await query(`
    create table if not exists landing_content (
      id             int primary key default 1 check (id = 1),
      title          text not null,
      subtitle       text not null,
      mission        text not null,
      light_meaning  text not null,
      refuge_meaning text not null,
      cta_text       text not null,
      updated_at     timestamptz not null default now()
    )`);

  // Everything else on the landing page (sections, features, steps, quote...) lives in this JSON blob.
  await query(`alter table landing_content add column if not exists config jsonb not null default '{}'::jsonb`);

  await query(`
    create table if not exists admins (
      id            serial primary key,
      email         text not null unique,
      password_hash text not null,
      created_at    timestamptz not null default now(),
      last_login_at timestamptz
    )`);

  await query(`
    create table if not exists sessions (
      token_hash text primary key,
      admin_id   int not null references admins(id) on delete cascade,
      expires_at timestamptz not null
    )`);

  await query(`
    create table if not exists page_views (
      id         bigserial primary key,
      path       text not null,
      category   text,
      created_at timestamptz not null default now()
    )`);
  await query(`create index if not exists page_views_at on page_views (created_at desc)`);
}

export const DEFAULT_LANDING = {
  title: 'Light & Refuge',
  subtitle: "Finding hope, comfort, and spiritual strength through God's Word",
  mission:
    'Light & Refuge exists to remind people that God is present, faithful, and already working in their lives—especially during times of depression, anxiety, loneliness, and uncertainty.',
  lightMeaning:
    "In Scripture, light represents God's presence, truth, and hope. Even in our darkest moments, God's light breaks through, guiding us and reminding us that darkness cannot overcome the light of His love and promises.",
  refugeMeaning:
    'God is our refuge—a safe place where we can find shelter, protection, and peace. When life feels overwhelming, we can run to Him and find rest, knowing He is our stronghold and ever-present help in trouble.',
  ctaText:
    "Explore scriptures organized by your emotional and spiritual needs. Find comfort, hope, and strength in God's Word.",
};

export function parseReference(reference) {
  const m = String(reference).match(/^(.+?)\s+(\d+):(\d+)/);
  return m
    ? { book: m[1].trim(), chapter: parseInt(m[2], 10), verse: parseInt(m[3], 10) }
    : { book: String(reference).trim() || 'Unknown', chapter: 1, verse: 1 };
}

async function seed() {
  // Landing content (single row)
  const d = DEFAULT_LANDING;
  await query(
    `insert into landing_content (id, title, subtitle, mission, light_meaning, refuge_meaning, cta_text)
     values (1, $1, $2, $3, $4, $5, $6) on conflict (id) do nothing`,
    [d.title, d.subtitle, d.mission, d.lightMeaning, d.refugeMeaning, d.ctaText]
  );

  // Categories + verses from lib/data.ts, only into an empty database
  const { rows } = await query('select count(*)::int as n from categories');
  if (rows[0].n === 0) {
    const { categories } = await import('../lib/data.ts');
    await transaction(async (q) => {
      for (const [i, cat] of categories.entries()) {
        const { rows: [c] } = await q(
          `insert into categories (name, description, icon, tagline, color, sort_order)
           values ($1, $2, $3, $4, $5, $6) returning id`,
          [cat.name, cat.description, cat.icon, cat.tagline, cat.color, i]
        );
        for (const v of cat.verses) {
          const p = parseReference(v.reference);
          await q(
            `insert into verses (category_id, book, chapter, verse, reference, text)
             values ($1, $2, $3, $4, $5, $6) on conflict do nothing`,
            [c.id, p.book, p.chapter, p.verse, v.reference, v.text]
          );
        }
      }
    });
    console.log(`Seeded ${categories.length} categories from lib/data.ts`);
  }

  // First admin account
  const { rows: admins } = await query('select count(*)::int as n from admins');
  if (admins[0].n === 0) {
    const email = (process.env.ADMIN_EMAIL || 'admin@lightrefuge.com').toLowerCase();
    const password = process.env.ADMIN_PASSWORD || 'admin123';
    await query('insert into admins (email, password_hash) values ($1, $2)', [email, hashPassword(password)]);
    console.log(`Created admin account ${email}`);
    if (!process.env.ADMIN_PASSWORD) {
      console.warn('  ⚠ Using the default password "admin123". Change it from the admin dashboard or set ADMIN_PASSWORD before first run.');
    }
  }
}

// ---- Password hashing (scrypt, no native deps) ----
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password, stored) {
  const [scheme, salt, hash] = String(stored).split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 64);
  const known = Buffer.from(hash, 'hex');
  return known.length === test.length && crypto.timingSafeEqual(known, test);
}
