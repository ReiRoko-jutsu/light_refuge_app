// Stories, Bible books/text, daily verse schedule and reader reflections.
// Wired into server/index.js with registerBible(); tables are created by migrateBible().
import { query } from './db.js';

const BOOKS = {
  OT: ['Genesis:50', 'Exodus:40', 'Leviticus:27', 'Numbers:36', 'Deuteronomy:34', 'Joshua:24', 'Judges:21', 'Ruth:4',
    '1 Samuel:31', '2 Samuel:24', '1 Kings:22', '2 Kings:25', '1 Chronicles:29', '2 Chronicles:36', 'Ezra:10',
    'Nehemiah:13', 'Esther:10', 'Job:42', 'Psalms:150', 'Proverbs:31', 'Ecclesiastes:12', 'Song of Solomon:8',
    'Isaiah:66', 'Jeremiah:52', 'Lamentations:5', 'Ezekiel:48', 'Daniel:12', 'Hosea:14', 'Joel:3', 'Amos:9',
    'Obadiah:1', 'Jonah:4', 'Micah:7', 'Nahum:3', 'Habakkuk:3', 'Zephaniah:3', 'Haggai:2', 'Zechariah:14', 'Malachi:4'],
  NT: ['Matthew:28', 'Mark:16', 'Luke:24', 'John:21', 'Acts:28', 'Romans:16', '1 Corinthians:16', '2 Corinthians:13',
    'Galatians:6', 'Ephesians:6', 'Philippians:4', 'Colossians:4', '1 Thessalonians:5', '2 Thessalonians:3',
    '1 Timothy:6', '2 Timothy:4', 'Titus:3', 'Philemon:1', 'Hebrews:13', 'James:5', '1 Peter:5', '2 Peter:3',
    '1 John:5', '2 John:1', '3 John:1', 'Jude:1', 'Revelation:22'],
};

// Short summaries written for this app; verse text is the public-domain King James Version.
const STORIES = [
  {
    title: 'David: Courage and a Shepherd’s Heart', character: 'David', icon: '🪨', color: 'from-amber-400 to-orange-500',
    summary: 'A shepherd boy who trusted God, faced a giant, and became a king who still wrote songs of honest prayer.',
    body: 'David was the youngest son of Jesse and spent his days caring for sheep. When the Philistine giant Goliath mocked the armies of Israel, David stepped forward with a sling and a stone, trusting in God rather than armor.\n\nLater, as king, David made serious mistakes, yet he turned back to God in sincere repentance. Many of the Psalms record his fear, his joy, and his trust, which is why they comfort people in every season.\n\nDavid’s story reminds us that God works through ordinary people, and that He is near to the brokenhearted.',
    verses: [
      { reference: '1 Samuel 17:45', text: 'Then said David to the Philistine, Thou comest to me with a sword, and with a spear, and with a shield: but I come to thee in the name of the LORD of hosts, the God of the armies of Israel, whom thou hast defied.' },
      { reference: 'Psalm 23:1', text: 'The LORD is my shepherd; I shall not want.' },
      { reference: 'Psalm 34:18', text: 'The LORD is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit.' },
    ],
  },
  {
    title: 'Solomon: Asking for Wisdom', character: 'Solomon', icon: '👑', color: 'from-blue-400 to-cyan-500',
    summary: 'A young king who asked God for an understanding heart instead of riches, and became known for wisdom.',
    body: 'When Solomon became king after his father David, God appeared to him and invited him to ask for anything. Solomon did not ask for wealth or long life. He asked for an understanding heart to lead God’s people well.\n\nGod was pleased and gave him wisdom, along with the honor he had not asked for. Solomon built the temple in Jerusalem and wrote much of Proverbs.\n\nHis life also warns us: wisdom needs to be lived out, and a heart that drifts from God loses its way. The beginning of wisdom is still to trust and honor the Lord.',
    verses: [
      { reference: '1 Kings 3:9', text: 'Give therefore thy servant an understanding heart to judge thy people, that I may discern between good and bad: for who is able to judge this thy so great a people?' },
      { reference: 'Proverbs 3:5', text: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding.' },
      { reference: 'Proverbs 9:10', text: 'The fear of the LORD is the beginning of wisdom: and the knowledge of the holy is understanding.' },
    ],
  },
  {
    title: 'Jesus: Rest for the Weary', character: 'Jesus', icon: '✝️', color: 'from-rose-400 to-pink-500',
    summary: 'The Son of God who came to bring light, forgiveness, and rest to everyone who comes to Him.',
    body: 'Jesus lived among ordinary people, healing the sick, welcoming the outcast, and teaching about the love of the Father. He called Himself the light of the world and the good shepherd.\n\nHe invited the tired and burdened to come to Him for rest. Through His death and resurrection, He offers forgiveness and new life to all who believe.\n\nWhen life feels heavy, the invitation of Jesus is simple: come as you are.',
    verses: [
      { reference: 'Matthew 11:28', text: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.' },
      { reference: 'John 8:12', text: 'Then spake Jesus again unto them, saying, I am the light of the world: he that followeth me shall not walk in darkness, but shall have the light of life.' },
      { reference: 'John 3:16', text: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.' },
    ],
  },
];

export async function migrateBible() {
  await query(`
    create table if not exists stories (
      id         uuid primary key default gen_random_uuid(),
      title      text not null,
      character  text not null default '',
      summary    text not null default '',
      body       text not null default '',
      verses     jsonb not null default '[]'::jsonb,
      icon       text not null default '📖',
      color      text not null default 'from-amber-400 to-orange-500',
      sort_order int not null default 0,
      is_active  boolean not null default true,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )`);
  await query(`
    create table if not exists bible_books (
      id         serial primary key,
      name       text not null unique,
      testament  text not null check (testament in ('OT','NT')),
      chapters   int not null,
      sort_order int not null,
      is_active  boolean not null default true
    )`);
  await query(`
    create table if not exists bible_text (
      book    text not null,
      chapter int not null,
      verse   int not null,
      text    text not null,
      primary key (book, chapter, verse)
    )`);
  await query(`
    create table if not exists daily_schedule (
      kind     text not null check (kind in ('weekday','date')),
      key      text not null,
      verse_id uuid not null references verses(id) on delete cascade,
      primary key (kind, key)
    )`);
  await query(`
    create table if not exists reflections (
      id          bigserial primary key,
      target_type text not null,
      target_ref  text not null,
      name        text not null,
      message     text not null,
      created_at  timestamptz not null default now()
    )`);
  await query(`create index if not exists reflections_target on reflections (target_type, target_ref, created_at desc)`);

  const { rows: [{ n: bookCount }] } = await query('select count(*)::int as n from bible_books');
  if (bookCount === 0) {
    let order = 0;
    for (const [testament, list] of Object.entries(BOOKS)) {
      for (const item of list) {
        const i = item.lastIndexOf(':');
        await query('insert into bible_books (name, testament, chapters, sort_order) values ($1,$2,$3,$4)',
          [item.slice(0, i), testament, Number(item.slice(i + 1)), order++]);
      }
    }
  }
  const { rows: [{ n: storyCount }] } = await query('select count(*)::int as n from stories');
  if (storyCount === 0) {
    for (const [i, s] of STORIES.entries()) {
      await query(
        `insert into stories (title, character, summary, body, verses, icon, color, sort_order)
         values ($1,$2,$3,$4,$5::jsonb,$6,$7,$8)`,
        [s.title, s.character, s.summary, s.body, JSON.stringify(s.verses), s.icon, s.color, i]);
    }
  }
}

const toStory = (r) => ({
  id: r.id, title: r.title, character: r.character, summary: r.summary, body: r.body,
  verses: r.verses ?? [], icon: r.icon, color: r.color, sortOrder: r.sort_order, isActive: r.is_active,
});
const toBook = (r) => ({ id: r.id, name: r.name, testament: r.testament, chapters: r.chapters, isActive: r.is_active, hasText: r.has_text ?? false });
const toReflection = (r) => ({ id: String(r.id), type: r.target_type, ref: r.target_ref, name: r.name, message: r.message, createdAt: r.created_at });

const TARGET_TYPES = new Set(['verse', 'story', 'bible']);
const isoDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

export function registerBible(app, admin, { wrap, HttpError, str, toVerse, VERSE_SELECT }) {
  // ---------- Public ----------
  app.get('/api/stories', wrap(async (_req, res) => {
    const { rows } = await query('select * from stories where is_active order by sort_order, created_at');
    res.json(rows.map(toStory));
  }));

  app.get('/api/stories/:id', wrap(async (req, res) => {
    const { rows } = await query('select * from stories where id = $1 and is_active', [req.params.id]);
    if (!rows[0]) throw new HttpError(404, 'Story not found');
    res.json(toStory(rows[0]));
  }));

  app.get('/api/bible/books', wrap(async (_req, res) => {
    const { rows } = await query(
      `select b.*, exists (select 1 from bible_text t where t.book = b.name) as has_text
       from bible_books b where b.is_active order by b.sort_order`);
    res.json(rows.map(toBook));
  }));

  app.get('/api/bible/:book/:chapter', wrap(async (req, res) => {
    const chapter = parseInt(req.params.chapter, 10);
    if (!Number.isInteger(chapter) || chapter < 1) throw new HttpError(400, 'Bad chapter');
    const { rows: books } = await query('select * from bible_books where name = $1 and is_active', [req.params.book]);
    if (!books[0]) throw new HttpError(404, 'Book not found');
    const { rows } = await query('select verse, text from bible_text where book = $1 and chapter = $2 order by verse', [books[0].name, chapter]);
    res.json({ book: books[0].name, chapter, chapters: books[0].chapters, verses: rows });
  }));

  // Today's verse: a specific date wins, then the weekday slot (Mon=1 .. Sun=7). Null -> client falls back to rotation.
  app.get('/api/daily', wrap(async (req, res) => {
    const q = str(req.query.date, 10);
    const date = isoDate(q) ? q : new Date().toISOString().slice(0, 10);
    const weekday = ((new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;
    const { rows } = await query(
      `select v.*, c.name as category_name, s.kind
       from daily_schedule s join verses v on v.id = s.verse_id join categories c on c.id = v.category_id
       where v.is_active and ((s.kind = 'date' and s.key = $1) or (s.kind = 'weekday' and s.key = $2))
       order by (s.kind = 'date') desc limit 1`,
      [date, String(weekday)]);
    res.json(rows[0] ? { ...toVerse(rows[0]), source: rows[0].kind, date } : { verse: null, date });
  }));

  // Reflections (readers share what a verse/story means to them)
  app.get('/api/reflections', wrap(async (req, res) => {
    const type = str(req.query.type, 20), ref = str(req.query.ref, 200);
    if (!TARGET_TYPES.has(type) || !ref) throw new HttpError(400, 'type and ref are required');
    const { rows } = await query(
      'select * from reflections where target_type = $1 and target_ref = $2 order by created_at desc limit 50', [type, ref]);
    res.json(rows.map(toReflection));
  }));

  const hits = new Map(); // ip -> timestamps, simple spam guard (5 posts / minute)
  app.post('/api/reflections', wrap(async (req, res) => {
    const now = Date.now();
    const recent = (hits.get(req.ip) || []).filter((t) => now - t < 60_000);
    if (recent.length >= 5) throw new HttpError(429, 'Please wait a moment before posting again');
    hits.set(req.ip, [...recent, now]);
    if (hits.size > 5000) hits.clear();

    const type = str(req.body?.type, 20), ref = str(req.body?.ref, 200);
    const name = str(req.body?.name, 60) || 'Anonymous';
    const message = str(req.body?.message, 1000);
    if (!TARGET_TYPES.has(type) || !ref) throw new HttpError(400, 'type and ref are required');
    if (message.length < 2) throw new HttpError(400, 'Please write a reflection');
    const { rows } = await query(
      'insert into reflections (target_type, target_ref, name, message) values ($1,$2,$3,$4) returning *',
      [type, ref, name, message]);
    res.status(201).json(toReflection(rows[0]));
  }));

  // ---------- Admin ----------
  const storyFields = (b) => {
    const f = {
      title: str(b?.title, 200), character: str(b?.character, 100), summary: str(b?.summary, 600),
      body: str(b?.body, 20000), icon: str(b?.icon, 8) || '📖', color: str(b?.color, 80) || 'from-amber-400 to-orange-500',
      isActive: b?.isActive !== false,
      verses: (Array.isArray(b?.verses) ? b.verses : []).slice(0, 30)
        .map((v) => ({ reference: str(v?.reference, 100), text: str(v?.text, 2000) })).filter((v) => v.reference && v.text),
    };
    if (!f.title) throw new HttpError(400, 'Title is required');
    return f;
  };

  admin.get('/stories', wrap(async (_req, res) => {
    const { rows } = await query('select * from stories order by sort_order, created_at');
    res.json(rows.map(toStory));
  }));
  admin.post('/stories', wrap(async (req, res) => {
    const f = storyFields(req.body);
    const { rows } = await query(
      `insert into stories (title, character, summary, body, verses, icon, color, is_active, sort_order)
       values ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,(select coalesce(max(sort_order),0)+1 from stories)) returning *`,
      [f.title, f.character, f.summary, f.body, JSON.stringify(f.verses), f.icon, f.color, f.isActive]);
    res.status(201).json(toStory(rows[0]));
  }));
  admin.put('/stories/:id', wrap(async (req, res) => {
    const f = storyFields(req.body);
    const { rows } = await query(
      `update stories set title=$1, character=$2, summary=$3, body=$4, verses=$5::jsonb, icon=$6, color=$7,
         is_active=$8, updated_at=now() where id=$9 returning *`,
      [f.title, f.character, f.summary, f.body, JSON.stringify(f.verses), f.icon, f.color, f.isActive, req.params.id]);
    if (!rows[0]) throw new HttpError(404, 'Story not found');
    res.json(toStory(rows[0]));
  }));
  admin.delete('/stories/:id', wrap(async (req, res) => {
    await query('delete from stories where id = $1', [req.params.id]);
    res.json({ ok: true });
  }));

  // Which Bible books are shown
  admin.get('/bible/books', wrap(async (_req, res) => {
    const { rows } = await query(
      `select b.*, exists (select 1 from bible_text t where t.book = b.name) as has_text
       from bible_books b order by b.sort_order`);
    res.json(rows.map(toBook));
  }));
  admin.put('/bible/books', wrap(async (req, res) => {
    // body: { ids: number[], isActive: boolean }  (bulk show/hide)
    const ids = (Array.isArray(req.body?.ids) ? req.body.ids : []).map(Number).filter(Number.isInteger);
    if (!ids.length) throw new HttpError(400, 'No books given');
    await query('update bible_books set is_active = $1 where id = any($2::int[])', [req.body?.isActive !== false, ids]);
    res.json({ ok: true });
  }));

  // Bible text import: { book: "Genesis", verses: [{ chapter, verse, text }] } (re-import overwrites)
  admin.post('/bible/import', wrap(async (req, res) => {
    const book = str(req.body?.book, 60);
    const { rows: [b] } = await query('select * from bible_books where name = $1', [book]);
    if (!b) throw new HttpError(400, `Unknown book "${book}"`);
    const verses = Array.isArray(req.body?.verses) ? req.body.verses : [];
    if (!verses.length) throw new HttpError(400, 'No verses given');
    let n = 0;
    for (const v of verses) {
      const chapter = parseInt(v?.chapter, 10), verse = parseInt(v?.verse, 10), text = str(v?.text, 4000);
      if (!(chapter >= 1 && chapter <= b.chapters) || !(verse >= 1) || !text) continue;
      await query(
        `insert into bible_text (book, chapter, verse, text) values ($1,$2,$3,$4)
         on conflict (book, chapter, verse) do update set text = excluded.text`, [b.name, chapter, verse, text]);
      n++;
    }
    res.json({ imported: n, skipped: verses.length - n });
  }));

  // Daily verse schedule
  admin.get('/daily', wrap(async (_req, res) => {
    const { rows } = await query(
      `select s.kind, s.key, v.id as verse_id, v.reference, v.text
       from daily_schedule s join verses v on v.id = s.verse_id order by s.kind, s.key`);
    res.json(rows.map((r) => ({ kind: r.kind, key: r.key, verseId: r.verse_id, reference: r.reference, text: r.text })));
  }));
  admin.put('/daily', wrap(async (req, res) => {
    // body: { kind: 'weekday'|'date', key: '1'..'7' | 'YYYY-MM-DD', verseId: uuid | null (clears) }
    const kind = str(req.body?.kind, 10), key = str(req.body?.key, 10);
    const okKey = kind === 'weekday' ? /^[1-7]$/.test(key) : kind === 'date' ? isoDate(key) : false;
    if (!okKey) throw new HttpError(400, 'Bad kind/key');
    const verseId = req.body?.verseId;
    if (!verseId) {
      await query('delete from daily_schedule where kind = $1 and key = $2', [kind, key]);
    } else {
      await query(
        `insert into daily_schedule (kind, key, verse_id) values ($1,$2,$3)
         on conflict (kind, key) do update set verse_id = excluded.verse_id`, [kind, key, verseId]);
    }
    res.json({ ok: true });
  }));

  // Reflection moderation
  admin.get('/reflections', wrap(async (_req, res) => {
    const { rows } = await query('select * from reflections order by created_at desc limit 200');
    res.json(rows.map(toReflection));
  }));
  admin.delete('/reflections/:id', wrap(async (req, res) => {
    if (!/^\d+$/.test(req.params.id)) throw new HttpError(404, 'Not found');
    await query('delete from reflections where id = $1', [req.params.id]);
    res.json({ ok: true });
  }));
}
