import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { categories as bundledCategories, Category, Verse } from '../../lib/data';
import { api } from '../api';

export type VerseWithCategory = Verse & { category: string };

interface ScriptureState {
  categories: Category[];
  loading: boolean;
  /** true when the server couldn't be reached and the bundled verses are shown */
  offline: boolean;
  reload: () => Promise<void>;
  allVerses: VerseWithCategory[];
  randomVerse: (exclude?: VerseWithCategory) => VerseWithCategory | null;
  todayVerse: VerseWithCategory | null;
}

const ScriptureContext = createContext<ScriptureState | null>(null);

function dayIndex(length: number) {
  // Same verse for everyone all day, changes at local midnight
  const d = new Date();
  const seed = d.getFullYear() * 1000 + Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86_400_000);
  return length ? seed % length : 0;
}

export function ScriptureProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(bundledCategories);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [scheduled, setScheduled] = useState<VerseWithCategory | null>(null);

  const reload = useCallback(async () => {
    try {
      const data = await api.categories();
      setCategories(data);
      setOffline(false);
    } catch {
      setOffline(true); // keep whatever we already have (bundled data on first load)
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  // Verse chosen by the admin for today's date or weekday (Admin > Daily Verse); otherwise we rotate.
  useEffect(() => {
    const d = new Date();
    const local = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    api.daily(local).then((r) => {
      if (r.text && r.reference) setScheduled({ text: r.text, reference: r.reference, category: r.category ?? '' } as VerseWithCategory);
    }).catch(() => { /* offline: rotation below */ });
  }, []);

  const allVerses: VerseWithCategory[] = categories.flatMap((c) => c.verses.map((v) => ({ ...v, category: c.name })));

  const randomVerse = (exclude?: VerseWithCategory) => {
    if (!allVerses.length) return null;
    if (allVerses.length === 1) return allVerses[0];
    let v: VerseWithCategory;
    do { v = allVerses[Math.floor(Math.random() * allVerses.length)]; }
    while (exclude && v.reference === exclude.reference && v.text === exclude.text);
    return v;
  };

  const todayVerse = scheduled ?? (allVerses.length ? allVerses[dayIndex(allVerses.length)] : null);

  return (
    <ScriptureContext.Provider value={{ categories, loading, offline, reload, allVerses, randomVerse, todayVerse }}>
      {children}
    </ScriptureContext.Provider>
  );
}

export function useScripture() {
  const ctx = useContext(ScriptureContext);
  if (!ctx) throw new Error('useScripture must be used inside <ScriptureProvider>');
  return ctx;
}
