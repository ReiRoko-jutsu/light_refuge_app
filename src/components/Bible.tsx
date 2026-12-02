import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, MessageCircle, Send } from 'lucide-react';
import { api, BibleBook, BibleChapter, Reflection, Story } from '../api';

type Go = (path: string) => void;

const NAME_KEY = 'lr:reflector-name';
const when = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

/** Reflection box: readers share what a verse, story or chapter means to them. */
export function Reflections({ type, refKey, title = 'Reflections' }: { type: 'verse' | 'story' | 'bible'; refKey: string; title?: string }) {
  const [items, setItems] = useState<Reflection[]>([]);
  const [name, setName] = useState(() => { try { return localStorage.getItem(NAME_KEY) || ''; } catch { return ''; } });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    api.reflections(type, refKey).then((r) => live && setItems(r)).catch(() => live && setItems([]));
    return () => { live = false; };
  }, [type, refKey]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError('');
    try {
      const r = await api.addReflection({ type, ref: refKey, name, message });
      setItems((cur) => [r, ...cur]);
      setMessage('');
      try { localStorage.setItem(NAME_KEY, name); } catch { /* private mode */ }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not post your reflection');
    } finally { setBusy(false); }
  };

  return (
    <section className="mt-10 bg-white/90 rounded-2xl border border-amber-100 shadow-lg p-5 sm:p-8">
      <h3 className="flex items-center gap-2 text-2xl font-serif text-gray-800 mb-1">
        <MessageCircle className="w-6 h-6 text-amber-600" /> {title}
      </h3>
      <p className="text-sm text-gray-600 mb-5">What does this mean to you? Share a thought to encourage others.</p>
      <form onSubmit={submit} className="space-y-3 mb-6">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Your name (optional)"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1000} rows={3} required placeholder="Write your reflection…"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <button type="submit" disabled={busy || message.trim().length < 2}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg font-semibold disabled:opacity-50">
          <Send className="w-4 h-4" /> {busy ? 'Posting…' : 'Share reflection'}
        </button>
      </form>
      {items.length === 0 ? (
        <p className="text-gray-500 text-sm">No reflections yet. Be the first to share.</p>
      ) : (
        <ul className="space-y-4">
          {items.map((r) => (
            <li key={r.id} className="border-l-4 border-amber-300 pl-4">
              <p className="text-gray-800 whitespace-pre-wrap break-words">{r.message}</p>
              <p className="text-xs text-gray-500 mt-1">{r.name} · {when(r.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Story cards (David, Solomon, Jesus, ...). Used on the landing page and the Stories page. */
export function StoryCards({ go }: { go: Go }) {
  const [stories, setStories] = useState<Story[]>([]);
  useEffect(() => { api.stories().then(setStories).catch(() => setStories([])); }, []);
  if (!stories.length) return null;
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {stories.map((s, i) => (
        <motion.button
          key={s.id}
          onClick={() => go(`/story/${s.id}`)}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1 }}
          whileHover={{ y: -6 }}
          className="text-left bg-white rounded-2xl shadow-lg hover:shadow-2xl border border-gray-100 overflow-hidden"
        >
          <div className={`bg-gradient-to-br ${s.color} p-6 text-5xl`}>{s.icon}</div>
          <div className="p-6">
            <p className="text-xs uppercase tracking-wider text-amber-700 font-semibold mb-1">{s.character}</p>
            <h3 className="text-xl font-serif font-semibold text-gray-800 mb-2">{s.title}</h3>
            <p className="text-gray-600 text-sm leading-relaxed mb-4">{s.summary}</p>
            <span className="inline-flex items-center gap-1 text-amber-700 font-medium text-sm">Read the story <ArrowRight className="w-4 h-4" /></span>
          </div>
        </motion.button>
      ))}
    </div>
  );
}

export function StoriesPage({ go }: { go: Go }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
      <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-gray-800 text-center mb-3">Bible Stories</h1>
        <p className="text-center text-gray-600 mb-10">Stories of faith, with the Scripture behind them</p>
        <StoryCards go={go} />
      </div>
    </div>
  );
}

export function StoryPage({ id, go }: { id: string; go: Go }) {
  const [story, setStory] = useState<Story | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => { api.story(id).then(setStory).catch(() => setMissing(true)); }, [id]);

  if (missing) return <div className="p-12 text-center text-gray-600">Story not found. <button className="text-amber-700 underline" onClick={() => go('/stories')}>Back to stories</button></div>;
  if (!story) return <div className="p-12 text-center text-gray-500">Loading…</div>;
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
      <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        <button onClick={() => go('/stories')} className="flex items-center gap-2 text-amber-700 mb-6"><ArrowLeft className="w-4 h-4" /> All stories</button>
        <div className={`bg-gradient-to-br ${story.color} rounded-2xl p-8 text-center mb-8`}>
          <div className="text-6xl mb-3">{story.icon}</div>
          <h1 className="text-2xl sm:text-4xl font-serif font-bold text-white">{story.title}</h1>
        </div>
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 space-y-4 text-gray-700 leading-relaxed text-lg">
          {story.body.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
        </div>
        {story.verses.length > 0 && (
          <div className="mt-8 space-y-4">
            <h2 className="text-2xl font-serif text-gray-800">Scripture</h2>
            {story.verses.map((v) => (
              <blockquote key={v.reference} className="bg-amber-50 border-l-4 border-amber-400 rounded-r-xl p-5">
                <p className="font-serif italic text-gray-800 text-lg">“{v.text}”</p>
                <p className="text-amber-700 font-semibold mt-2">{v.reference}</p>
              </blockquote>
            ))}
          </div>
        )}
        <Reflections type="story" refKey={story.id} />
      </div>
    </div>
  );
}

/** All books of the Bible the admin has chosen to show. */
export function BiblePage({ go }: { go: Go }) {
  const [books, setBooks] = useState<BibleBook[] | null>(null);
  useEffect(() => { api.bibleBooks().then(setBooks).catch(() => setBooks([])); }, []);
  const group = (t: 'OT' | 'NT') => (books ?? []).filter((b) => b.testament === t);
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
      <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-gray-800 text-center mb-3">The Bible</h1>
        <p className="text-center text-gray-600 mb-10">Choose a book to read</p>
        {books === null && <p className="text-center text-gray-500">Loading…</p>}
        {books?.length === 0 && <p className="text-center text-gray-500">No books are available right now.</p>}
        {(['OT', 'NT'] as const).map((t) => group(t).length > 0 && (
          <section key={t} className="mb-10">
            <h2 className="text-2xl font-serif text-gray-800 mb-4">{t === 'OT' ? 'Old Testament' : 'New Testament'}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {group(t).map((b) => (
                <button key={b.id} onClick={() => go(`/bible/${encodeURIComponent(b.name)}`)}
                  className="bg-white rounded-xl border border-gray-200 hover:border-amber-400 hover:shadow-md p-4 text-left transition-all">
                  <p className="font-semibold text-gray-800">{b.name}</p>
                  <p className="text-xs text-gray-500">{b.chapters} chapter{b.chapters === 1 ? '' : 's'}</p>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function BibleBookPage({ book, go }: { book: string; go: Go }) {
  const [info, setInfo] = useState<BibleBook | null | undefined>(undefined);
  useEffect(() => { api.bibleBooks().then((bs) => setInfo(bs.find((b) => b.name === book) ?? null)).catch(() => setInfo(null)); }, [book]);
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        <button onClick={() => go('/bible')} className="flex items-center gap-2 text-amber-700 mb-6"><ArrowLeft className="w-4 h-4" /> All books</button>
        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-gray-800 mb-6">{book}</h1>
        {info === undefined && <p className="text-gray-500">Loading…</p>}
        {info === null && <p className="text-gray-600">This book isn’t available.</p>}
        {info && (
          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
            {Array.from({ length: info.chapters }, (_, i) => i + 1).map((c) => (
              <button key={c} onClick={() => go(`/bible/${encodeURIComponent(book)}/${c}`)}
                className="aspect-square bg-white rounded-lg border border-gray-200 hover:border-amber-400 hover:bg-amber-50 font-medium text-gray-700">{c}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function BibleChapterPage({ book, chapter, go }: { book: string; chapter: number; go: Go }) {
  const [data, setData] = useState<BibleChapter | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setData(null); setFailed(false);
    api.bibleChapter(book, chapter).then(setData).catch(() => setFailed(true));
  }, [book, chapter]);
  const to = (c: number) => go(`/bible/${encodeURIComponent(book)}/${c}`);
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
      <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        <button onClick={() => go(`/bible/${encodeURIComponent(book)}`)} className="flex items-center gap-2 text-amber-700 mb-6"><ArrowLeft className="w-4 h-4" /> {book}</button>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-gray-800 mb-6">{book} {chapter}</h1>
        {failed && <p className="text-gray-600">Could not load this chapter. Check your connection.</p>}
        {!data && !failed && <p className="text-gray-500">Loading…</p>}
        {data && (
          <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
            {data.verses.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <BookOpen className="w-10 h-10 mx-auto mb-3 text-amber-400" />
                The text for this chapter is coming soon.
              </div>
            ) : (
              <p className="font-serif text-lg leading-loose text-gray-800">
                {data.verses.map((v) => (<span key={v.verse}><sup className="text-amber-600 font-sans text-xs mr-1">{v.verse}</sup>{v.text} </span>))}
              </p>
            )}
          </div>
        )}
        <div className="flex justify-between mt-6">
          <button disabled={chapter <= 1} onClick={() => to(chapter - 1)} className="flex items-center gap-1 px-4 py-2 bg-white rounded-lg border disabled:opacity-40"><ArrowLeft className="w-4 h-4" /> Previous</button>
          <button disabled={!!data && chapter >= data.chapters} onClick={() => to(chapter + 1)} className="flex items-center gap-1 px-4 py-2 bg-white rounded-lg border disabled:opacity-40">Next <ArrowRight className="w-4 h-4" /></button>
        </div>
        <Reflections type="bible" refKey={`${book} ${chapter}`} title="Reflect on this chapter" />
      </div>
    </div>
  );
}
