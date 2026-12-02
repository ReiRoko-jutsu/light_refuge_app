import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { api, BibleBook, DailyEntry, Reflection, Story, Verse } from '../../api';

type Sub = 'stories' | 'books' | 'daily' | 'reflections';
const input = 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none';
const card = 'bg-white/90 rounded-xl p-5 shadow border border-gray-200';
const btn = 'inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg font-semibold disabled:opacity-50';
const COLORS = ['from-amber-400 to-orange-500', 'from-blue-400 to-cyan-500', 'from-green-400 to-emerald-500', 'from-rose-400 to-pink-500', 'from-purple-400 to-indigo-500'];

function Msg({ m }: { m: { ok: boolean; text: string } | null }) {
  if (!m) return null;
  return <p className={`mb-4 p-3 rounded-lg text-sm ${m.ok ? 'bg-green-50 text-green-700' : 'bg-rose-50 text-rose-700'}`}>{m.text}</p>;
}
const errText = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong');

// ---------- Stories ----------
const blankStory: Partial<Story> = { title: '', character: '', summary: '', body: '', icon: '📖', color: COLORS[0], verses: [], isActive: true };

function StoriesTab() {
  const [list, setList] = useState<Story[]>([]);
  const [edit, setEdit] = useState<Partial<Story> | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const load = () => api.adminStories().then(setList).catch((e) => setMsg({ ok: false, text: errText(e) }));
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!edit) return;
    try { await api.saveStory(edit); setEdit(null); setMsg({ ok: true, text: 'Story saved.' }); load(); }
    catch (e) { setMsg({ ok: false, text: errText(e) }); }
  };
  const remove = async (s: Story) => {
    if (!confirm(`Delete "${s.title}"?`)) return;
    try { await api.deleteStory(s.id); load(); } catch (e) { setMsg({ ok: false, text: errText(e) }); }
  };

  if (edit) {
    const verses = edit.verses ?? [];
    const setV = (i: number, patch: Partial<{ reference: string; text: string }>) =>
      setEdit({ ...edit, verses: verses.map((v, j) => (j === i ? { ...v, ...patch } : v)) });
    return (
      <div className={`${card} space-y-3`}>
        <Msg m={msg} />
        <div className="grid sm:grid-cols-2 gap-3">
          <input className={input} placeholder="Title" value={edit.title ?? ''} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
          <input className={input} placeholder="Character (e.g. David)" value={edit.character ?? ''} onChange={(e) => setEdit({ ...edit, character: e.target.value })} />
          <input className={input} placeholder="Icon (emoji)" value={edit.icon ?? ''} onChange={(e) => setEdit({ ...edit, icon: e.target.value })} />
          <select className={input} value={edit.color} onChange={(e) => setEdit({ ...edit, color: e.target.value })}>
            {COLORS.map((c) => <option key={c} value={c}>{c.replace('from-', '').split(' ')[0]}</option>)}
          </select>
        </div>
        <textarea className={input} rows={2} placeholder="Short summary (shown on the card)" value={edit.summary ?? ''} onChange={(e) => setEdit({ ...edit, summary: e.target.value })} />
        <textarea className={input} rows={8} placeholder="The story (blank line between paragraphs)" value={edit.body ?? ''} onChange={(e) => setEdit({ ...edit, body: e.target.value })} />
        <h4 className="font-semibold text-gray-700">Scripture verses</h4>
        {verses.map((v, i) => (
          <div key={i} className="border rounded-lg p-3 space-y-2">
            <div className="flex gap-2">
              <input className={input} placeholder="Reference (John 3:16)" value={v.reference} onChange={(e) => setV(i, { reference: e.target.value })} />
              <button type="button" aria-label="Remove verse" className="px-2 text-rose-600" onClick={() => setEdit({ ...edit, verses: verses.filter((_, j) => j !== i) })}><Trash2 className="w-4 h-4" /></button>
            </div>
            <textarea className={input} rows={2} placeholder="Verse text" value={v.text} onChange={(e) => setV(i, { text: e.target.value })} />
          </div>
        ))}
        <button type="button" className="flex items-center gap-1 text-amber-700 font-medium" onClick={() => setEdit({ ...edit, verses: [...verses, { reference: '', text: '' }] })}><Plus className="w-4 h-4" /> Add verse</button>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.isActive !== false} onChange={(e) => setEdit({ ...edit, isActive: e.target.checked })} /> Show on the site</label>
        <div className="flex gap-3">
          <button className={btn} onClick={save}><Save className="w-4 h-4" /> Save</button>
          <button className="px-4 py-2 bg-gray-100 rounded-lg" onClick={() => { setEdit(null); setMsg(null); }}>Cancel</button>
        </div>
      </div>
    );
  }
  return (
    <div>
      <Msg m={msg} />
      <button className={`${btn} mb-4`} onClick={() => setEdit({ ...blankStory })}><Plus className="w-4 h-4" /> New story</button>
      <div className="space-y-3">
        {list.map((s) => (
          <div key={s.id} className={`${card} flex items-center justify-between gap-3`}>
            <div className="min-w-0">
              <p className="font-semibold text-gray-800 truncate">{s.icon} {s.title} {!s.isActive && <span className="text-xs text-gray-500">(hidden)</span>}</p>
              <p className="text-sm text-gray-500 truncate">{s.summary}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button className="px-3 py-1.5 bg-gray-100 rounded-lg" onClick={() => setEdit(s)}>Edit</button>
              <button className="px-3 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg" onClick={() => remove(s)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Books (which show + text import) ----------
function parseImport(raw: string) {
  const t = raw.trim();
  if (t.startsWith('[')) return JSON.parse(t) as { chapter: number; verse: number; text: string }[];
  // Lines like "1:1 In the beginning..."
  return t.split(/\r?\n/).map((l) => l.match(/^\s*(\d+):(\d+)\s+(.+)$/)).filter((m): m is RegExpMatchArray => !!m)
    .map((m) => ({ chapter: Number(m[1]), verse: Number(m[2]), text: m[3].trim() }));
}

function BooksTab() {
  const [books, setBooks] = useState<BibleBook[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [book, setBook] = useState('Genesis');
  const [raw, setRaw] = useState('');
  const [busy, setBusy] = useState(false);
  const load = () => api.adminBooks().then(setBooks).catch((e) => setMsg({ ok: false, text: errText(e) }));
  useEffect(() => { load(); }, []);

  const toggle = async (ids: number[], on: boolean) => {
    try { await api.setBooksActive(ids, on); load(); } catch (e) { setMsg({ ok: false, text: errText(e) }); }
  };
  const doImport = async () => {
    setBusy(true); setMsg(null);
    try {
      const verses = parseImport(raw);
      if (!verses.length) throw new Error('Nothing to import. Use lines like "1:1 In the beginning…" or a JSON array.');
      const r = await api.importBible(book, verses);
      setMsg({ ok: true, text: `Imported ${r.imported} verses${r.skipped ? `, skipped ${r.skipped}` : ''}.` });
      setRaw(''); load();
    } catch (e) { setMsg({ ok: false, text: errText(e) }); } finally { setBusy(false); }
  };

  const ids = (t?: 'OT' | 'NT') => books.filter((b) => !t || b.testament === t).map((b) => b.id);
  return (
    <div className="space-y-6">
      <Msg m={msg} />
      <div className={card}>
        <h3 className="font-semibold text-gray-800 mb-3">Books shown on the site</h3>
        <div className="flex flex-wrap gap-2 mb-4 text-sm">
          <button className="px-3 py-1.5 bg-gray-100 rounded-lg" onClick={() => toggle(ids(), true)}>Show all</button>
          <button className="px-3 py-1.5 bg-gray-100 rounded-lg" onClick={() => toggle(ids(), false)}>Hide all</button>
          <button className="px-3 py-1.5 bg-gray-100 rounded-lg" onClick={() => toggle(ids('OT'), true)}>Show Old Testament</button>
          <button className="px-3 py-1.5 bg-gray-100 rounded-lg" onClick={() => toggle(ids('NT'), true)}>Show New Testament</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {books.map((b) => (
            <label key={b.id} className="flex items-center gap-2 text-sm bg-white border rounded-lg px-3 py-2">
              <input type="checkbox" checked={b.isActive} onChange={(e) => toggle([b.id], e.target.checked)} />
              <span className="truncate">{b.name}</span>
              {b.hasText && <span className="ml-auto text-green-600 text-xs">text</span>}
            </label>
          ))}
        </div>
      </div>
      <div className={card}>
        <h3 className="font-semibold text-gray-800 mb-1">Add Bible text</h3>
        <p className="text-sm text-gray-500 mb-3">Paste one book at a time, one verse per line as <code>chapter:verse text</code>, or a JSON array of <code>{'{chapter, verse, text}'}</code>. Importing again overwrites matching verses. Only add text you have the rights to use.</p>
        <select className={`${input} mb-3`} value={book} onChange={(e) => setBook(e.target.value)}>{books.map((b) => <option key={b.id}>{b.name}</option>)}</select>
        <textarea className={`${input} mb-3 font-mono text-sm`} rows={8} value={raw} onChange={(e) => setRaw(e.target.value)} placeholder={'1:1 In the beginning God created the heaven and the earth.\n1:2 ...'} />
        <button className={btn} disabled={busy || !raw.trim()} onClick={doImport}>{busy ? 'Importing…' : 'Import'}</button>
      </div>
    </div>
  );
}

// ---------- Daily verse schedule ----------
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function DailyTab() {
  const [verses, setVerses] = useState<Verse[]>([]);
  const [sched, setSched] = useState<DailyEntry[]>([]);
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const loadSched = () => api.dailySchedule().then(setSched).catch((e) => setMsg({ ok: false, text: errText(e) }));
  useEffect(() => { api.listVerses().then(setVerses).catch(() => {}); loadSched(); }, []);

  const value = (kind: string, key: string) => sched.find((s) => s.kind === kind && s.key === key)?.verseId ?? '';
  const set = async (kind: 'weekday' | 'date', key: string, id: string) => {
    try { await api.setDaily(kind, key, id || null); setMsg(null); loadSched(); } catch (e) { setMsg({ ok: false, text: errText(e) }); }
  };
  const days = useMemo(() => {
    const [y, m] = month.split('-').map(Number);
    const n = new Date(y, m, 0).getDate();
    return Array.from({ length: n }, (_, i) => {
      const d = new Date(y, m - 1, i + 1);
      return { key: `${month}-${String(i + 1).padStart(2, '0')}`, label: `${i + 1} ${DAYS[(d.getDay() + 6) % 7].slice(0, 3)}` };
    });
  }, [month]);

  const Select = ({ k, kind }: { k: string; kind: 'weekday' | 'date' }) => (
    <select className={input} value={value(kind, k)} onChange={(e) => set(kind, k, e.target.value)}>
      <option value="">{kind === 'weekday' ? '— rotate automatically —' : '— use weekday verse —'}</option>
      {verses.filter((v) => v.isActive).map((v) => <option key={v.id} value={v.id}>{v.reference} — {v.text.slice(0, 50)}</option>)}
    </select>
  );

  return (
    <div className="space-y-6">
      <Msg m={msg} />
      <div className={card}>
        <h3 className="font-semibold text-gray-800 mb-1">Weekly plan (Monday to Sunday)</h3>
        <p className="text-sm text-gray-500 mb-3">The verse shown on the home page each weekday. Leave empty to rotate automatically.</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {DAYS.map((d, i) => (<div key={d}><label className="text-sm font-medium text-gray-700">{d}</label><Select k={String(i + 1)} kind="weekday" /></div>))}
        </div>
      </div>
      <div className={card}>
        <h3 className="font-semibold text-gray-800 mb-1">Specific dates</h3>
        <p className="text-sm text-gray-500 mb-3">Pick a verse for a particular day. It overrides the weekly plan.</p>
        <input type="month" className={`${input} max-w-xs mb-4`} value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
        <div className="grid sm:grid-cols-2 gap-3">
          {days.map((d) => (<div key={d.key}><label className="text-sm font-medium text-gray-700">{d.label}</label><Select k={d.key} kind="date" /></div>))}
        </div>
      </div>
    </div>
  );
}

// ---------- Reflection moderation ----------
function ReflectionsTab() {
  const [list, setList] = useState<Reflection[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const load = () => api.adminReflections().then(setList).catch((e) => setMsg({ ok: false, text: errText(e) }));
  useEffect(() => { load(); }, []);
  return (
    <div>
      <Msg m={msg} />
      {list.length === 0 && <p className="text-gray-500">No reflections yet.</p>}
      <div className="space-y-3">
        {list.map((r) => (
          <div key={r.id} className={`${card} flex justify-between gap-3`}>
            <div className="min-w-0">
              <p className="text-gray-800 whitespace-pre-wrap break-words">{r.message}</p>
              <p className="text-xs text-gray-500 mt-1">{r.name} · {r.type}: {r.ref} · {new Date(r.createdAt).toLocaleString()}</p>
            </div>
            <button className="text-rose-600 shrink-0" aria-label="Delete reflection" onClick={async () => { await api.deleteReflection(r.id).catch(() => {}); load(); }}><Trash2 className="w-5 h-5" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminBible() {
  const [sub, setSub] = useState<Sub>('stories');
  const tabs: [Sub, string][] = [['stories', 'Stories'], ['books', 'Bible books'], ['daily', 'Daily verse'], ['reflections', 'Reflections']];
  return (
    <div>
      <h2 className="text-2xl font-serif text-gray-800 mb-4">Stories, Bible & Daily Verse</h2>
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {tabs.map(([id, label]) => (
          <button key={id} onClick={() => setSub(id)}
            className={`px-4 py-2 rounded-lg whitespace-nowrap ${sub === id ? 'bg-amber-500 text-white' : 'bg-white border text-gray-700'}`}>{label}</button>
        ))}
      </div>
      {sub === 'stories' && <StoriesTab />}
      {sub === 'books' && <BooksTab />}
      {sub === 'daily' && <DailyTab />}
      {sub === 'reflections' && <ReflectionsTab />}
    </div>
  );
}
