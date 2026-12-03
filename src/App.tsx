import { useState, createContext, useContext, useEffect, useRef } from 'react';
import { Home, Heart, BookOpen, Sparkles, LogIn, LogOut, Shield, Lock, Mail, ArrowRight, BookOpenCheck, Save, Lightbulb, BarChart3, Users, Quote, FileText, Eye, Layout, KeyRound, Download, Upload, WifiOff, Search, Trash2, UserPlus } from 'lucide-react';
import { reflectionPrompts } from '../lib/data';
import { useBookmarks } from './hooks/useBookmarks';
import { useLandingContent, COLOR_OPTIONS } from './hooks/useLandingContent';
import TodaysLight from './components/TodaysLight';
import CategoryCard from './components/CategoryCard';
import VerseCard from './components/VerseCard';
import AdminCategoryManager from './components/admin/AdminCategoryManager';
import AdminVerseManager from './components/admin/AdminVerseManager';
import AdminLandingContent from './components/admin/AdminLandingContent';
import AdminBible from './components/admin/AdminBible';
import { Reflections, StoryCards, StoriesPage, StoryPage, BiblePage, BibleBookPage, BibleChapterPage } from './components/Bible';
import { motion, useInView } from 'framer-motion';
import { api, session, AUTH_EXPIRED_EVENT, Stats, AdminAccount, downloadBackup, importBackupFile } from './api';
import { ScriptureProvider, useScripture } from './context/ScriptureContext';

// Authentication Context
interface AuthContextType {
  isAuthenticated: boolean;
  email: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  email: null,
  login: async () => {},
  logout: () => {}
});

const useAuth = () => useContext(AuthContext);

// Navbar Component
function Navbar({ currentPath, setCurrentPath }: { currentPath: string; setCurrentPath: (path: string) => void }) {
  const { isAuthenticated, logout } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/content', label: 'Scriptures', icon: BookOpen },
    { path: '/stories', label: 'Stories', icon: Users },
    { path: '/bible', label: 'Bible', icon: BookOpenCheck },
    { path: '/bookmarks', label: 'Bookmarks', icon: Heart }
  ];

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <button
              onClick={() => setCurrentPath('/')}
              className="flex items-center gap-1 sm:gap-2 group"
            >
              <div className="transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                <img src="/icon.svg" alt="" className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg" />
              </div>
              <span className="text-sm sm:text-base md:text-lg lg:text-xl font-serif font-semibold text-gray-800 group-hover:text-amber-600 transition-colors">
                <span className="navbar-logo-full">Light & Refuge</span>
                <span className="navbar-logo-short">L&R</span>
              </span>
            </button>

            <div className="flex items-center gap-1 sm:gap-2">
              {/* Desktop/tablet: links in the top bar (phones use the bottom bar below) */}
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPath === item.path;
                
                return (
                  <button
                    key={item.path}
                    onClick={() => setCurrentPath(item.path)}
                    className={`relative hidden sm:flex items-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm md:text-base font-medium transition-all duration-200 ${
                      isActive
                        ? 'text-amber-600 bg-amber-50 shadow-sm'
                        : 'text-gray-700 hover:text-amber-600 hover:bg-amber-50/50'
                    }`}
                  >
                    <Icon className="w-4 h-4 sm:w-4 sm:h-4 md:w-5 md:h-5" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}
              
              <div className="sm:ml-2 sm:pl-2 sm:border-l border-gray-200 flex items-center gap-1 sm:gap-2">
                {isAuthenticated ? (
                  <>
                    <button
                      onClick={() => setCurrentPath('/admin')}
                      className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm md:text-base font-medium text-gray-700 hover:text-amber-600 hover:bg-amber-50 transition-all duration-200"
                      title="Admin"
                    >
                      <Shield className="w-4 h-4 sm:w-4 sm:h-4 md:w-5 md:h-5" />
                      <span className="hidden md:inline">Admin</span>
                    </button>
                    <button
                      onClick={logout}
                      className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm md:text-base font-medium text-white bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 transition-all duration-200 shadow-md hover:shadow-lg"
                      title="Sign Out"
                    >
                      <LogOut className="w-4 h-4 sm:w-4 sm:h-4 md:w-5 md:h-5" />
                      <span className="hidden md:inline">Sign Out</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setShowLoginModal(true)}
                    className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm md:text-base font-medium text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
                    title="Login"
                  >
                    <LogIn className="w-4 h-4 sm:w-4 sm:h-4 md:w-5 md:h-5" />
                    <span className="hidden sm:inline">Login</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Phones: bottom tab bar (Home, Scriptures, Bible, Saved) so nothing is squeezed at the top */}
      <nav
        className="sm:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-lg border-t border-gray-200"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="grid grid-cols-4">
          {navItems.filter((i) => i.path !== '/stories').map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;
            return (
              <button
                key={item.path}
                onClick={() => setCurrentPath(item.path)}
                aria-label={item.label}
                className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-amber-600' : 'text-gray-500'
                }`}
              >
                <span className={`px-4 py-1 rounded-full ${isActive ? 'bg-amber-100' : ''}`}>
                  <Icon className="w-5 h-5" />
                </span>
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {showLoginModal && (
        <LoginModal onClose={() => setShowLoginModal(false)} />
      )}
    </>
  );
}

// Login Modal Component
function LoginModal({ onClose }: { onClose: () => void }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setSubmitting(true);
    try {
      await login(email, password);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign in');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <form onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full max-w-md overflow-hidden max-h-[100dvh] overflow-y-auto">
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full mb-4">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-white">Admin Login</h2>
          <p className="text-amber-50 mt-2">Access your dashboard</p>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="admin@example.com"
                autoComplete="username"
                inputMode="email"
                autoFocus
                className="w-full pl-10 pr-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full pl-10 pr-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2 pb-[env(safe-area-inset-bottom)]">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-all duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-60"
            >
              {submitting ? 'Signing in…' : 'Sign In'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

// Footer Component
function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-8">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <p className="text-gray-600 text-sm">
          © {new Date().getFullYear()} Light & Refuge. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

// Animated Counter Component
function AnimatedCounter({ end, duration = 2 }: { end: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    
    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / (duration * 1000), 1);
      setCount(Math.floor(progress * end));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [isInView, end, duration]);

  return <span ref={ref}>{count.toLocaleString()}</span>;
}

// Page Components
const ICONS: Record<string, typeof Sparkles> = { Sparkles, Lightbulb, BookOpenCheck, Save, BookOpen, Heart, Download, Shield };

function LandingPage({ setCurrentPath }: { setCurrentPath: (path: string) => void }) {
  const { content } = useLandingContent();
  const { categories, todayVerse: dbTodayVerse, allVerses } = useScripture();
  const todayVerse = dbTodayVerse ?? { text: '', reference: '', category: '' };
  const totalVerses = allVerses.length;
  const totalCategories = categories.length;
  const [reflectionPrompt] = useState(() => reflectionPrompts[Math.floor(Math.random() * reflectionPrompts.length)]);
  const statsRef = useRef(null);
  const statsInView = useInView(statsRef, { once: true });

  const fade = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6 } } as const;
  const heading = 'text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-gray-800 mb-4';

  return (
    <div className="min-h-screen">
      {/* Hero (no photos: pure gradient; all text editable in Admin > Landing Page) */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-amber-700 via-orange-700 to-blue-900">
        <motion.div
          className="absolute inset-0 opacity-25"
          animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
          transition={{ duration: 20, repeat: Infinity, repeatType: 'reverse' }}
          style={{ backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.4) 0%, transparent 55%)', backgroundSize: '200% 200%' }}
        />
        <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto py-20">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: 'easeOut' }}>
            <Sparkles className="w-16 h-16 sm:w-20 sm:h-20 text-amber-300 mx-auto mb-6" />
            <p className="text-amber-200 tracking-widest uppercase text-sm sm:text-base mb-4">{content.title}</p>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 text-white leading-tight">
              {content.heroHeading}
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl text-amber-50 mb-10 font-light leading-relaxed max-w-3xl mx-auto">
              {content.subtitle}
            </p>
            <motion.button
              onClick={() => setCurrentPath('/content')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold text-lg sm:text-xl shadow-2xl hover:shadow-amber-500/50 transition-all"
            >
              {content.heroButton}
              <ArrowRight className="w-6 h-6" />
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* Intro: mission, light, refuge (above the verse) */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fade} className="text-center mb-12">
            <h2 className={heading}>{content.introTitle}</h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">{content.introBody}</p>
          </motion.div>
          <motion.p {...fade} className="text-center text-xl sm:text-2xl font-serif text-gray-700 max-w-4xl mx-auto mb-12 leading-relaxed">
            {content.mission}
          </motion.p>
          <div className="grid md:grid-cols-2 gap-6 sm:gap-8">
            <motion.div {...fade} className="rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100">
              <h3 className="text-2xl font-serif font-semibold text-amber-700 mb-3">Light</h3>
              <p className="text-gray-700 leading-relaxed">{content.lightMeaning}</p>
            </motion.div>
            <motion.div {...fade} className="rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100">
              <h3 className="text-2xl font-serif font-semibold text-blue-700 mb-3">Refuge</h3>
              <p className="text-gray-700 leading-relaxed">{content.refugeMeaning}</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fade} className="text-center mb-16">
            <h2 className={heading}>{content.featuresTitle}</h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">{content.featuresSubtitle}</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {content.features.map((feature, index) => {
              const Icon = ICONS[feature.icon] ?? Sparkles;
              return (
                <motion.div
                  key={`${feature.title}-${index}`}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  whileHover={{ y: -8 }}
                  className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg hover:shadow-2xl transition-all border border-gray-100"
                >
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${COLOR_OPTIONS[feature.color] ?? COLOR_OPTIONS.amber} flex items-center justify-center mb-6`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fade} className="text-center mb-16">
            <h2 className={heading}>{content.stepsTitle}</h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">{content.stepsSubtitle}</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {content.steps.map((step, index) => (
              <motion.div
                key={`${step.title}-${index}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, duration: 0.6 }}
                className="bg-white rounded-2xl p-6 sm:p-8 shadow-xl"
              >
                <div className="w-12 h-12 mb-5 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center font-bold text-lg">
                  {String(index + 1).padStart(2, '0')}
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-3">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Bible: read online now, offline download later (all text editable) */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div {...fade}>
            <BookOpen className="w-14 h-14 text-amber-600 mx-auto mb-6" />
            <h2 className={heading}>{content.bibleTitle}</h2>
            <p className="text-lg sm:text-xl text-gray-600 mb-8">{content.bibleBody}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => setCurrentPath('/bible')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold shadow-lg"
              >
                <BookOpen className="w-5 h-5" />
                {content.bibleOnlineLabel}
              </button>
              <span className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-600 rounded-xl font-medium">
                <Download className="w-5 h-5" />
                {content.bibleOfflineLabel}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Bible stories */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fade} className="text-center mb-12">
            <h2 className={heading}>{content.storiesTitle}</h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">{content.storiesSubtitle}</p>
          </motion.div>
          <StoryCards go={setCurrentPath} />
          <div className="text-center mt-8">
            <button onClick={() => setCurrentPath('/stories')} className="inline-flex items-center gap-2 text-amber-700 font-semibold">
              See all stories <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Featured verse */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fade} className="text-center mb-12">
            <h2 className={heading}>{content.featuredTitle}</h2>
            <p className="text-lg text-gray-600">{content.featuredSubtitle}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-8 sm:p-12 shadow-2xl border border-amber-100"
          >
            <div className="text-center mb-8">
              <p className="text-2xl sm:text-3xl md:text-4xl font-serif text-gray-800 leading-relaxed italic mb-6">“{todayVerse.text}”</p>
              <p className="text-xl sm:text-2xl text-amber-600 font-semibold">{todayVerse.reference}</p>
            </div>
            <div className="bg-white/60 rounded-xl p-6 mb-8 border border-amber-100">
              <p className="text-gray-700 italic text-center">{reflectionPrompt}</p>
            </div>
            <div className="text-center">
              <motion.button
                onClick={() => setCurrentPath('/content')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold text-lg shadow-lg"
              >
                Read Full Reflection
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </div>
          </motion.div>
          {todayVerse.reference && <Reflections type="verse" refKey={todayVerse.reference} title="Reflect on today's verse" />}
        </div>
      </section>

      {/* Quote */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-900 via-indigo-800 to-purple-900">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div {...fade}>
            <Quote className="w-16 h-16 text-amber-300 mx-auto mb-8" />
            <blockquote className="text-3xl sm:text-4xl md:text-5xl font-serif text-white leading-relaxed mb-8 italic">“{content.quoteText}”</blockquote>
            <p className="text-xl sm:text-2xl text-amber-200 font-semibold">— {content.quoteReference}</p>
          </motion.div>
        </div>
      </section>

      {/* Stats (real counts from the database) */}
      <section ref={statsRef} className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fade} className="text-center mb-16">
            <h2 className={heading}>{content.statsTitle}</h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">{content.statsSubtitle}</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12">
            <div className="bg-white rounded-2xl p-8 sm:p-10 text-center shadow-xl">
              <BookOpen className="w-12 h-12 sm:w-16 sm:h-16 text-amber-600 mx-auto mb-6" />
              <div className="text-4xl sm:text-5xl md:text-6xl font-bold text-amber-600 mb-2">
                {statsInView ? <AnimatedCounter end={totalVerses} /> : '0'}
              </div>
              <p className="text-lg sm:text-xl text-gray-700 font-semibold">Verses Available</p>
            </div>
            <div className="bg-white rounded-2xl p-8 sm:p-10 text-center shadow-xl">
              <BarChart3 className="w-12 h-12 sm:w-16 sm:h-16 text-blue-600 mx-auto mb-6" />
              <div className="text-4xl sm:text-5xl md:text-6xl font-bold text-blue-600 mb-2">
                {statsInView ? <AnimatedCounter end={totalCategories} /> : '0'}
              </div>
              <p className="text-lg sm:text-xl text-gray-700 font-semibold">Categories to Explore</p>
            </div>
          </div>
          {content.footerText && <p className="text-center text-gray-600 mt-12">{content.footerText}</p>}
        </div>
      </section>

      <motion.div className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1 }}>
        <motion.button
          onClick={() => setCurrentPath('/content')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-6 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-full font-semibold shadow-2xl flex items-center gap-2"
        >
          <Sparkles className="w-5 h-5" />
          <span className="hidden sm:inline">Get Started</span>
          <span className="sm:hidden">Start</span>
        </motion.button>
      </motion.div>
    </div>
  );
}

function OfflineNotice() {
  const { offline } = useScripture();
  if (!offline) return null;
  return (
    <div className="mb-6 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
      <WifiOff className="w-4 h-4 shrink-0" />
      Can't reach the server right now. Showing the built-in verses.
    </div>
  );
}

function ContentPage({ setCurrentPath }: { setCurrentPath: (path: string) => void }) {
  const { categories, allVerses, loading } = useScripture();
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const results = q
    ? allVerses.filter(v => v.text.toLowerCase().includes(q) || v.reference.toLowerCase().includes(q) || v.category.toLowerCase().includes(q)).slice(0, 30)
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
        <OfflineNotice />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 sm:mb-12"
        >
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-gray-800 mb-3 sm:mb-4">
            Scripture Categories
          </h1>
          <p className="text-base sm:text-xl text-gray-600">
            Explore verses organized by your spiritual and emotional needs
          </p>
        </motion.div>

        {/* Search */}
        <div className="relative max-w-xl mx-auto mb-8 sm:mb-10">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search verses, e.g. peace, fear, Psalm 23"
            className="w-full pl-12 pr-4 py-3 text-base bg-white/90 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
          />
        </div>

        {q ? (
          <div className="mb-12">
            <p className="text-sm text-gray-600 mb-4">{results.length === 0 ? 'No verses found.' : `${results.length}${results.length === 30 ? '+' : ''} verse${results.length === 1 ? '' : 's'} found`}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {results.map((verse, index) => (
                <VerseCard key={`${verse.category}-${verse.reference}`} verse={verse} category={verse.category} index={Math.min(index, 6)} />
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-12">
            {loading && categories.length === 0 && <p className="text-gray-500">Loading…</p>}
            {categories.map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index, 8) * 0.08 }}
              >
                <CategoryCard
                  category={category}
                  onClick={() => setCurrentPath(`/category/${encodeURIComponent(category.name)}`)}
                />
              </motion.div>
            ))}
          </div>
        )}

        {/* Today's Light */}
        <TodaysLight />
      </div>
    </div>
  );
}

function CategoryPage({ categoryName, setCurrentPath }: { categoryName: string; setCurrentPath: (path: string) => void }) {
  const { categories, loading } = useScripture();
  const category = categories.find(cat => cat.name.toLowerCase() === categoryName.toLowerCase());

  if (!category) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">{loading ? 'Loading…' : 'Category not found'}</h2>
          {!loading && (
            <button
              onClick={() => setCurrentPath('/content')}
              className="px-6 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
            >
              Back to Categories
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 py-6 sm:py-12">
        <button
          onClick={() => setCurrentPath('/content')}
          className="mb-4 sm:mb-6 -ml-2 px-2 py-2 flex items-center gap-2 text-gray-600 hover:text-amber-600 transition-colors"
        >
          ← Back to Categories
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 sm:mb-8"
        >
          <div className="text-4xl sm:text-5xl mb-3">{category.icon}</div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-gray-800 mb-3 sm:mb-4">
            {category.name}
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 mb-2">{category.tagline}</p>
          <p className="text-gray-700">{category.description}</p>
          <p className="text-sm text-amber-700 mt-3">{category.verses.length} verse{category.verses.length === 1 ? '' : 's'}</p>
        </motion.div>

        {category.verses.length === 0 ? (
          <p className="text-gray-600">No verses in this category yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {category.verses.map((verse, index) => (
              <VerseCard
                key={`${verse.reference}-${index}`}
                verse={verse}
                category={category.name}
                index={Math.min(index, 6)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BookmarksPage({ setCurrentPath }: { setCurrentPath: (path: string) => void }) {
  const { bookmarks, removeBookmark } = useBookmarks();

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-gray-800 mb-6 sm:mb-8">Bookmarks</h1>
        {bookmarks.length === 0 ? (
          <div className="bg-white p-8 sm:p-12 rounded-xl shadow-lg border border-gray-200 text-center">
            <Heart className="w-16 h-16 text-amber-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">No bookmarks yet</h2>
            <p className="text-gray-600 mb-6">Start exploring scriptures and bookmark verses that speak to your heart.</p>
            <button
              onClick={() => setCurrentPath('/content')}
              className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg font-medium"
            >
              Explore Scriptures
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {bookmarks.map((bookmark, index) => (
              <motion.div
                key={`${bookmark.category}-${bookmark.reference}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index, 6) * 0.08 }}
                className="bg-white p-5 sm:p-6 rounded-xl shadow-lg border border-gray-200"
              >
                <div className="flex items-start justify-between mb-4 gap-3">
                  <span className="text-sm font-semibold text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
                    {bookmark.category}
                  </span>
                  <button
                    onClick={() => removeBookmark(bookmark, bookmark.category)}
                    className="p-2 -m-2 text-rose-500 hover:text-rose-600 transition-colors"
                    aria-label="Remove bookmark"
                  >
                    <Heart className="w-5 h-5 fill-current" />
                  </button>
                </div>
                <p className="text-gray-800 text-lg mb-3 leading-relaxed">{bookmark.text}</p>
                <p className="text-gray-600 font-medium">{bookmark.reference}</p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

type AdminTab = 'dashboard' | 'categories' | 'verses' | 'landing' | 'bible' | 'settings';

function StatCard({ icon: Icon, label, value, gradient, text }: { icon: typeof FileText; label: string; value: number | string; gradient: string; text: string }) {
  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl shadow-lg border border-gray-200">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-gradient-to-br ${gradient} rounded-lg flex items-center justify-center`}>
          <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm text-gray-600">{label}</p>
          <p className={`text-xl sm:text-3xl font-bold ${text}`}>{value}</p>
        </div>
      </div>
    </div>
  );
}

function AdminAccounts() {
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const load = () => api.listAdmins().then(setAdmins).catch((e) => setMsg({ type: 'error', text: e.message }));
  useEffect(() => { load(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const a = await api.addAdmin(email.trim(), password);
      setMsg({ type: 'success', text: `Admin ${a.email} created. They can sign in with the Login button now.` });
      setEmail(''); setPassword('');
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Failed to create admin' });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    try {
      await api.deleteAdmin(id);
      setConfirmId(null);
      setMsg({ type: 'success', text: 'Admin removed' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Failed to remove admin' });
    }
  };

  const input = 'w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none';

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 sm:p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Users className="w-5 h-5 text-amber-600" />
        <h3 className="text-lg font-semibold text-gray-800">Admin accounts</h3>
      </div>
      <p className="text-sm text-gray-600">Everyone listed here can sign in and edit all content.</p>
      {msg && (
        <div className={`px-4 py-3 rounded-lg text-sm border ${msg.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
          {msg.text}
        </div>
      )}

      <ul className="divide-y divide-gray-100 border border-gray-100 rounded-lg">
        {admins.map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-3 px-3 py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">
                {a.email} {a.isYou && <span className="ml-1 text-xs font-normal text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">you</span>}
              </p>
              <p className="text-xs text-gray-500">
                {a.lastLoginAt ? `Last login ${new Date(a.lastLoginAt).toLocaleString()}` : 'Never signed in'}
              </p>
            </div>
            {!a.isYou && (confirmId === a.id ? (
              <div className="flex gap-2 shrink-0">
                <button onClick={() => setConfirmId(null)} className="px-3 py-2 text-sm border border-gray-300 rounded-lg">Cancel</button>
                <button onClick={() => remove(a.id)} className="px-3 py-2 text-sm bg-rose-500 text-white rounded-lg">Remove</button>
              </div>
            ) : (
              <button onClick={() => setConfirmId(a.id)} className="shrink-0 p-2.5 text-rose-600 hover:bg-rose-50 rounded-lg" aria-label={`Remove ${a.email}`}>
                <Trash2 className="w-5 h-5" />
              </button>
            ))}
          </li>
        ))}
      </ul>

      <form onSubmit={add} className="space-y-3 pt-2">
        <p className="text-sm font-medium text-gray-700">Add a new admin</p>
        <input type="email" inputMode="email" autoComplete="off" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} required />
        <input type="password" autoComplete="new-password" placeholder="Password (min 8 characters)" value={password} onChange={(e) => setPassword(e.target.value)} className={input} minLength={8} required />
        <button type="submit" disabled={busy} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium rounded-lg disabled:opacity-60">
          <UserPlus className="w-4 h-4" /> {busy ? 'Creating…' : 'Create admin'}
        </button>
      </form>
    </div>
  );
}

function AdminSettings() {
  const { email } = useAuth();
  const { reload } = useScripture();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next !== confirm) return setMsg({ type: 'error', text: 'New passwords do not match' });
    setBusy(true);
    try {
      await api.changePassword(current, next);
      setMsg({ type: 'success', text: 'Password changed. Other devices were signed out.' });
      setCurrent(''); setNext(''); setConfirm('');
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Failed to change password' });
    } finally {
      setBusy(false);
    }
  };

  const onImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const r = await importBackupFile(file);
      await reload();
      setMsg({ type: 'success', text: `Imported ${r.categories} categories and ${r.verses} verses${r.skipped ? ` (${r.skipped} skipped)` : ''}.` });
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Import failed' });
    }
  };

  const input = 'w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none';

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Settings</h2>
      {msg && (
        <div className={`px-4 py-3 rounded-lg text-sm border ${msg.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
          {msg.text}
        </div>
      )}

      <form onSubmit={changePassword} className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-amber-600" />
          <h3 className="text-lg font-semibold text-gray-800">Change password</h3>
        </div>
        <p className="text-sm text-gray-600">Signed in as <strong>{email}</strong></p>
        <input type="password" autoComplete="current-password" placeholder="Current password" value={current} onChange={(e) => setCurrent(e.target.value)} className={input} required />
        <input type="password" autoComplete="new-password" placeholder="New password (min 8 characters)" value={next} onChange={(e) => setNext(e.target.value)} className={input} minLength={8} required />
        <input type="password" autoComplete="new-password" placeholder="Confirm new password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={input} required />
        <button type="submit" disabled={busy} className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium rounded-lg disabled:opacity-60">
          {busy ? 'Saving…' : 'Update password'}
        </button>
      </form>

      <AdminAccounts />

      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 sm:p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Backup</h3>
        <p className="text-sm text-gray-600">Download everything as JSON, or import a backup. Importing merges: existing categories and verses with the same name or reference are updated, nothing is deleted. Old exports from the previous localStorage version also work.</p>
        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={() => downloadBackup().catch((err) => setMsg({ type: 'error', text: err.message }))} className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
            <Download className="w-4 h-4" /> Export backup
          </button>
          <label className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 cursor-pointer">
            <Upload className="w-4 h-4" /> Import backup
            <input type="file" accept=".json,application/json" onChange={onImport} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const { isAuthenticated, logout } = useAuth();
  const { reload: reloadScripture } = useScripture();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsError, setStatsError] = useState('');
  const { bookmarks } = useBookmarks();

  const loadStats = async () => {
    try {
      setStats(await api.stats());
      setStatsError('');
    } catch (error) {
      setStatsError(error instanceof Error ? error.message : 'Failed to load statistics');
    }
  };

  // Admin changes refresh both the dashboard numbers and the public pages
  const onDataChange = () => {
    loadStats();
    reloadScripture();
  };

  useEffect(() => {
    if (isAuthenticated) loadStats();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="bg-rose-50 border border-rose-200 p-8 rounded-xl text-center">
            <Shield className="w-16 h-16 text-rose-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h2>
            <p className="text-gray-600">Please log in to access the admin dashboard</p>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof FileText }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'categories', label: 'Categories', icon: BookOpen },
    { id: 'verses', label: 'Verses', icon: FileText },
    { id: 'landing', label: 'Landing Page', icon: Layout },
    { id: 'bible', label: 'Stories, Bible & Daily', icon: BookOpenCheck },
    { id: 'settings', label: 'Settings & Admins', icon: KeyRound },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-3xl font-serif font-bold text-gray-800">Admin Dashboard</h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">Content is saved to PostgreSQL and goes live instantly</p>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 text-gray-700 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors text-sm sm:text-base"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Tabs: scroll sideways on phones */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-gray-200 sticky top-14 sm:top-16 z-40">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
          <div className="flex gap-1 sm:gap-2 overflow-x-auto no-scrollbar">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-3 sm:px-6 py-3 sm:py-4 font-medium transition-colors border-b-2 whitespace-nowrap text-sm sm:text-base ${
                  activeTab === id
                    ? 'text-amber-600 border-amber-600 bg-amber-50/50'
                    : 'text-gray-600 border-transparent hover:text-amber-600 hover:bg-amber-50/30'
                }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Overview</h2>
              {statsError && <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg text-sm">{statsError}</div>}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                <StatCard icon={FileText} label="Total Verses" value={stats?.totalVerses ?? '–'} gradient="from-amber-400 to-orange-500" text="text-amber-600" />
                <StatCard icon={BookOpen} label="Categories" value={stats?.totalCategories ?? '–'} gradient="from-blue-400 to-cyan-500" text="text-blue-600" />
                <StatCard icon={Eye} label="Views (7 days)" value={stats?.views.week ?? '–'} gradient="from-purple-400 to-indigo-500" text="text-purple-600" />
                <StatCard icon={Users} label="Your Bookmarks" value={bookmarks.length} gradient="from-green-400 to-emerald-500" text="text-green-600" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 sm:p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">Most Visited Categories</h3>
                  <p className="text-xs text-gray-500 mb-4">{stats ? `${stats.views.today} views today · ${stats.views.total} all time` : ''}</p>
                  {stats && stats.topCategories.length > 0 ? (
                    <div className="space-y-3">
                      {stats.topCategories.map((c) => {
                        const max = stats.topCategories[0].views || 1;
                        return (
                          <div key={c.name}>
                            <div className="flex justify-between text-sm mb-1 gap-2">
                              <span className="text-gray-700 truncate">{c.name}</span>
                              <span className="text-gray-500 tabular-nums">{c.views}</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full" style={{ width: `${(c.views / max) * 100}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No category visits yet</p>
                  )}
                </div>

                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 sm:p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Verses</h3>
                  {stats && stats.recentVerses.length > 0 ? (
                    <div className="space-y-3">
                      {stats.recentVerses.map((verse) => (
                        <div key={verse.id} className="border-l-4 border-amber-400 pl-4 py-2">
                          <p className="text-sm font-semibold text-amber-600">{verse.reference} <span className="font-normal text-gray-400">· {verse.category}</span></p>
                          <p className="text-sm text-gray-600 line-clamp-2">{verse.text}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No verses yet</p>
                  )}
                </div>

                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 sm:p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Categories</h3>
                  {stats && stats.recentCategories.length > 0 ? (
                    <div className="space-y-3">
                      {stats.recentCategories.map((category) => (
                        <div key={category.id} className="border-l-4 border-blue-400 pl-4 py-2">
                          <p className="text-sm font-semibold text-blue-600">{category.icon} {category.name}</p>
                          <p className="text-sm text-gray-600 line-clamp-2">{category.description}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No categories yet</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'categories' && <AdminCategoryManager onDataChange={onDataChange} />}
          {activeTab === 'verses' && <AdminVerseManager onDataChange={onDataChange} />}
          {activeTab === 'landing' && <AdminLandingContent />}
          {activeTab === 'bible' && <AdminBible />}
          {activeTab === 'settings' && <AdminSettings />}
        </motion.div>
      </main>
    </div>
  );
}

// Path lives in the URL hash (#/content) so the phone's Back button and shared links work
function readPath() {
  const h = window.location.hash.replace(/^#/, '');
  return h.startsWith('/') ? h : '/';
}

// Main App Component
function AppShell() {
  const [email, setEmail] = useState<string | null>(() => (session.token ? session.email : null));
  const [currentPath, setPathState] = useState(readPath);

  const setCurrentPath = (path: string) => {
    if (path === currentPath) return;
    window.location.hash = path;
  };

  useEffect(() => {
    const onHash = () => {
      setPathState(readPath());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Confirm the saved session is still valid, and drop it if the server says no
  useEffect(() => {
    if (session.token) api.me().then((r) => setEmail(r.email)).catch(() => {});
    const onExpired = () => setEmail(null);
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, []);

  // Anonymous page-view analytics
  useEffect(() => {
    const m = currentPath.match(/^\/category\/(.+)$/);
    api.trackView(currentPath, m ? decodeURIComponent(m[1]) : undefined);
  }, [currentPath]);

  const login = async (loginEmail: string, password: string) => {
    const r = await api.login(loginEmail.trim(), password);
    session.set(r.token, r.email);
    setEmail(r.email);
  };

  const logout = () => {
    api.logout().catch(() => {});
    session.clear();
    setEmail(null);
    setCurrentPath('/');
  };

  const renderPage = () => {
    if (currentPath.startsWith('/category/')) {
      const categoryName = decodeURIComponent(currentPath.replace('/category/', ''));
      return <CategoryPage categoryName={categoryName} setCurrentPath={setCurrentPath} />;
    }

    if (currentPath.startsWith('/story/')) return <StoryPage id={currentPath.replace('/story/', '')} go={setCurrentPath} />;
    const bm = currentPath.match(/^\/bible\/([^/]+)(?:\/(\d+))?$/);
    if (bm) {
      const book = decodeURIComponent(bm[1]);
      return bm[2] ? <BibleChapterPage book={book} chapter={Number(bm[2])} go={setCurrentPath} /> : <BibleBookPage book={book} go={setCurrentPath} />;
    }

    switch (currentPath) {
      case '/stories':
        return <StoriesPage go={setCurrentPath} />;
      case '/bible':
        return <BiblePage go={setCurrentPath} />;
      case '/':
        return <LandingPage setCurrentPath={setCurrentPath} />;
      case '/content':
        return <ContentPage setCurrentPath={setCurrentPath} />;
      case '/bookmarks':
        return <BookmarksPage setCurrentPath={setCurrentPath} />;
      case '/admin':
        return <AdminDashboard />;
      default:
        return <LandingPage setCurrentPath={setCurrentPath} />;
    }
  };

  const navPath = currentPath.startsWith('/category/') ? '/content'
    : currentPath.startsWith('/story/') ? '/stories'
    : currentPath.startsWith('/bible/') ? '/bible' : currentPath;

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!email, email, login, logout }}>
      <div className="flex flex-col min-h-screen bg-gray-50 pb-16 sm:pb-0">
        <Navbar currentPath={navPath} setCurrentPath={setCurrentPath} />
        <main className="flex-grow">
          {renderPage()}
        </main>
        <Footer />
      </div>
    </AuthContext.Provider>
  );
}

export default function App() {
  return (
    <ScriptureProvider>
      <AppShell />
    </ScriptureProvider>
  );
}
