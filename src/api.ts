// Thin client for the Light & Refuge API (server/index.js).
// In dev, Vite proxies /api to the API server; in production the API serves the app itself.

export interface Verse {
  id: string;
  categoryId: string;
  category: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
  reflection: string;
  reference: string;
  meanTime: number;
  isActive: boolean;
  dateAdded: string;
  lastModified: string;
}

export interface StoryVerse { reference: string; text: string }
export interface Story {
  id: string; title: string; character: string; summary: string; body: string;
  verses: StoryVerse[]; icon: string; color: string; sortOrder: number; isActive: boolean;
}
export interface BibleBook { id: number; name: string; testament: 'OT' | 'NT'; chapters: number; isActive: boolean; hasText: boolean }
export interface BibleChapter { book: string; chapter: number; chapters: number; verses: { verse: number; text: string }[] }
export interface Reflection { id: string; type: string; ref: string; name: string; message: string; createdAt: string }
export interface DailyEntry { kind: 'weekday' | 'date'; key: string; verseId: string; reference: string; text: string }
export interface DailyVerse { text?: string; reference?: string; category?: string; source?: 'weekday' | 'date'; date: string }

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  tagline: string;
  isActive: boolean;
  sortOrder?: number;
  verseCount?: number;
  dateAdded: string;
  lastModified: string;
}

export interface Stats {
  totalVerses: number;
  totalCategories: number;
  recentVerses: Verse[];
  recentCategories: Category[];
  views: { total: number; week: number; today: number };
  topCategories: { name: string; views: number }[];
}

export interface AdminAccount {
  id: number;
  email: string;
  createdAt: string;
  lastLoginAt: string | null;
  isYou: boolean;
}

export type CategoryInput = Pick<Category, 'name' | 'description' | 'icon' | 'color' | 'tagline' | 'isActive'>;
export type VerseInput = Pick<Verse, 'book' | 'chapter' | 'verse' | 'text' | 'reflection' | 'meanTime' | 'isActive'> & {
  categoryId?: string;
  category?: string;
  reference?: string;
};

const TOKEN_KEY = 'lr_admin_token';
const EMAIL_KEY = 'lr_admin_email';

function safeGet(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function safeSet(key: string, value: string | null) {
  try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch { /* private mode */ }
}

export const session = {
  get token() { return safeGet(TOKEN_KEY); },
  get email() { return safeGet(EMAIL_KEY); },
  set(token: string, email: string) { safeSet(TOKEN_KEY, token); safeSet(EMAIL_KEY, email); },
  clear() { safeSet(TOKEN_KEY, null); safeSet(EMAIL_KEY, null); },
};

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** Fired when the server rejects our token, so the app can drop back to guest mode. */
export const AUTH_EXPIRED_EVENT = 'lr:auth-expired';

// In the Android app (Capacitor) the web bundle is local, so API calls go to the server reachable
// over Tailscale. VITE_API_BASE may list several addresses separated by commas (e.g. the MagicDNS
// name first, then the Tailscale IP). If one can't be reached the next is tried and remembered.
const API_BASES = ((import.meta.env.VITE_API_BASE as string | undefined) ?? '')
  .split(',').map((b) => b.trim().replace(/\/+$/, '')).filter(Boolean);
let baseIdx = 0;

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const url = path;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = session.token;
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response | undefined;
  for (let tries = 0; tries < Math.max(1, API_BASES.length) && !res; tries++) {
    try {
      res = await fetch((API_BASES[baseIdx] ?? '') + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    } catch {
      if (API_BASES.length > 1) baseIdx = (baseIdx + 1) % API_BASES.length; // try the next address
    }
  }
  if (!res) throw new ApiError(0, 'Cannot reach the server. Check your connection.');
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token && !url.endsWith('/auth/login')) {
      session.clear();
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    throw new ApiError(res.status, data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

const get = <T>(url: string) => request<T>('GET', url);
const post = <T>(url: string, body?: unknown) => request<T>('POST', url, body ?? {});
const put = <T>(url: string, body: unknown) => request<T>('PUT', url, body);
const del = <T>(url: string) => request<T>('DELETE', url);

export const api = {
  // auth
  login: (email: string, password: string) => post<{ token: string; email: string }>('/api/auth/login', { email, password }),
  me: () => get<{ email: string }>('/api/auth/me'),
  logout: () => post<{ ok: true }>('/api/auth/logout'),
  changePassword: (currentPassword: string, newPassword: string) =>
    put<{ ok: true }>('/api/auth/password', { currentPassword, newPassword }),

  // public
  categories: () => get<import('../lib/data').Category[]>('/api/categories'),
  landing: () => get<import('./hooks/useLandingContent').LandingContent>('/api/landing'),
  trackView: (path: string, category?: string) => post<void>('/api/views', { path, category }).catch(() => {}),

  stories: () => get<Story[]>('/api/stories'),
  story: (id: string) => get<Story>(`/api/stories/${id}`),
  bibleBooks: () => get<BibleBook[]>('/api/bible/books'),
  bibleChapter: (book: string, chapter: number) => get<BibleChapter>(`/api/bible/${encodeURIComponent(book)}/${chapter}`),
  daily: (date: string) => get<DailyVerse>(`/api/daily?date=${date}`),
  reflections: (type: string, ref: string) => get<Reflection[]>(`/api/reflections?type=${type}&ref=${encodeURIComponent(ref)}`),
  addReflection: (r: { type: string; ref: string; name: string; message: string }) => post<Reflection>('/api/reflections', r),

  // admin
  adminStories: () => get<Story[]>('/api/admin/stories'),
  saveStory: (s: Partial<Story>) => (s.id ? put<Story>(`/api/admin/stories/${s.id}`, s) : post<Story>('/api/admin/stories', s)),
  deleteStory: (id: string) => del<{ ok: true }>(`/api/admin/stories/${id}`),
  adminBooks: () => get<BibleBook[]>('/api/admin/bible/books'),
  setBooksActive: (ids: number[], isActive: boolean) => put<{ ok: true }>('/api/admin/bible/books', { ids, isActive }),
  importBible: (book: string, verses: { chapter: number; verse: number; text: string }[]) =>
    post<{ imported: number; skipped: number }>('/api/admin/bible/import', { book, verses }),
  dailySchedule: () => get<DailyEntry[]>('/api/admin/daily'),
  setDaily: (kind: 'weekday' | 'date', key: string, verseId: string | null) => put<{ ok: true }>('/api/admin/daily', { kind, key, verseId }),
  adminReflections: () => get<Reflection[]>('/api/admin/reflections'),
  deleteReflection: (id: string) => del<{ ok: true }>(`/api/admin/reflections/${id}`),
  stats: () => get<Stats>('/api/admin/stats'),
  listCategories: () => get<Category[]>('/api/admin/categories'),
  addCategory: (c: CategoryInput) => post<Category>('/api/admin/categories', c),
  updateCategory: (id: string, c: CategoryInput) => put<Category>(`/api/admin/categories/${id}`, c),
  deleteCategory: (id: string) => del<{ ok: true }>(`/api/admin/categories/${id}`),
  listVerses: () => get<Verse[]>('/api/admin/verses'),
  addVerse: (v: VerseInput) => post<Verse>('/api/admin/verses', v),
  updateVerse: (id: string, v: VerseInput) => put<Verse>(`/api/admin/verses/${id}`, v),
  deleteVerse: (id: string) => del<{ ok: true }>(`/api/admin/verses/${id}`),
  listAdmins: () => get<AdminAccount[]>('/api/admin/admins'),
  addAdmin: (email: string, password: string) => post<AdminAccount>('/api/admin/admins', { email, password }),
  deleteAdmin: (id: number) => del<{ ok: true }>(`/api/admin/admins/${id}`),
  updateLanding: (l: unknown) => put<import('./hooks/useLandingContent').LandingContent>('/api/admin/landing', l),
  exportData: () => get<{ categories: Category[]; verses: Verse[] }>('/api/admin/export'),
  importData: (data: unknown) => post<{ categories: number; verses: number; skipped: number }>('/api/admin/import', data),
};

/** Download the full backup as a JSON file. */
export async function downloadBackup() {
  const data = await api.exportData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `light-refuge-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Read a JSON file chosen in an <input type="file"> and import it. */
export async function importBackupFile(file: File) {
  let data: unknown;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error('Invalid file: not JSON');
  }
  return api.importData(data);
}
