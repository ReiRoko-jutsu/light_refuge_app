import { useState, createContext, useContext, useEffect, useRef } from 'react';
import { Home, Heart, BookOpen, Sparkles, LogIn, LogOut, Shield, Lock, Mail, ArrowRight, BookOpenCheck, Save, Lightbulb, BarChart3, Users, Quote, FileText } from 'lucide-react';
import { categories, getTodayVerse, reflectionPrompts } from '../lib/data';
import { useBookmarks } from './hooks/useBookmarks';
import { useLandingContent } from './hooks/useLandingContent';
import TodaysLight from './components/TodaysLight';
import CategoryCard from './components/CategoryCard';
import VerseCard from './components/VerseCard';
import AdminCategoryManager from './components/admin/AdminCategoryManager';
import AdminVerseManager from './components/admin/AdminVerseManager';
import { motion, useInView } from 'framer-motion';
import { initializeStorage, getStatistics, verifyAdminCredentials, setAdminSession, clearAdminSession, Verse, Category } from './utils/localStorage';

// Authentication Context
interface AuthContextType {
  isAuthenticated: boolean;
  login: (email: string, password: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  login: () => {},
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
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-amber-600" />
              </div>
              <span className="text-sm sm:text-base md:text-lg lg:text-xl font-serif font-semibold text-gray-800 group-hover:text-amber-600 transition-colors">
                <span className="navbar-logo-full">Light & Refuge</span>
                <span className="navbar-logo-short">L&R</span>
              </span>
            </button>

            <div className="flex items-center gap-1 sm:gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPath === item.path;
                
                return (
                  <button
                    key={item.path}
                    onClick={() => setCurrentPath(item.path)}
                    className={`relative flex items-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm md:text-base font-medium transition-all duration-200 ${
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
              
              <div className="ml-1 sm:ml-2 pl-1 sm:pl-2 border-l border-gray-200 flex items-center gap-1 sm:gap-2">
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

  const handleSubmit = () => {
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    // Initialize storage and verify credentials
    try {
      initializeStorage();
      if (verifyAdminCredentials(email, password)) {
        setAdminSession(email);
        localStorage.setItem('adminAuth', 'true');
        localStorage.setItem('adminEmail', email);
        login(email, password);
        onClose();
      } else {
        setError('Invalid email or password');
      }
    } catch (error) {
      setError('Failed to verify credentials');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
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
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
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
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-all duration-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all duration-200 shadow-md hover:shadow-lg"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Footer Component
function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-8">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <p className="text-gray-600 text-sm">
          © 2024 Light & Refuge. All rights reserved.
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
function LandingPage({ setCurrentPath }: { setCurrentPath: (path: string) => void }) {
  const { content, loading } = useLandingContent();
  const todayVerse = getTodayVerse();
  const totalVerses = categories.reduce((sum, cat) => sum + cat.verses.length, 0);
  const totalCategories = categories.length;
  const statsRef = useRef(null);
  const statsInView = useInView(statsRef, { once: true });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  const features = [
    {
      icon: Sparkles,
      title: 'Daily Verse Inspiration',
      description: 'Receive a new verse each day with meaningful reflections to guide your spiritual journey.',
      color: 'from-amber-400 to-orange-500'
    },
    {
      icon: Lightbulb,
      title: 'AI-Powered Reflections',
      description: 'Deep insights and thoughtful prompts help you understand and apply God\'s Word to your life.',
      color: 'from-blue-400 to-cyan-500'
    },
    {
      icon: BookOpenCheck,
      title: 'Personal Reading Tracker',
      description: 'Track your progress, save favorite verses, and build a personal library of spiritual wisdom.',
      color: 'from-green-400 to-emerald-500'
    },
    {
      icon: Save,
      title: 'Save Your Spiritual Journey',
      description: 'Bookmark verses that speak to your heart and create a collection of meaningful moments.',
      color: 'from-rose-400 to-pink-500'
    }
  ];

  const steps = [
    {
      number: '01',
      title: 'Search or Discover Verses',
      description: 'Browse by category or search for verses that address your specific needs and emotions.',
      image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&h=600&fit=crop&q=80'
    },
    {
      number: '02',
      title: 'Read AI-Generated Reflections',
      description: 'Gain deeper understanding with thoughtful reflections that help you apply Scripture to your life.',
      image: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&h=600&fit=crop&q=80'
    },
    {
      number: '03',
      title: 'Track Your Journey',
      description: 'Save verses, add personal notes, and watch your spiritual growth unfold over time.',
      image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&h=600&fit=crop&q=80'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section with Background Image */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1920&h=1080&fit=crop&q=80)'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-amber-900/80 via-orange-800/70 to-blue-900/80" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        </div>

        {/* Animated Light Rays */}
        <motion.div
          className="absolute inset-0 opacity-20"
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%'],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: 'reverse'
          }}
          style={{
            backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.3) 0%, transparent 50%)',
            backgroundSize: '200% 200%'
          }}
        />

        {/* Content */}
        <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            <motion.div
              className="inline-block mb-6"
              animate={{
                rotate: [0, 10, -10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                repeatDelay: 2
              }}
            >
              <Sparkles className="w-16 h-16 sm:w-20 sm:h-20 text-amber-300" />
            </motion.div>

            <motion.h1
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 text-white leading-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
            >
              Discover Peace, Guidance, and Strength Through Scripture
            </motion.h1>

            <motion.p
              className="text-lg sm:text-xl md:text-2xl text-amber-50 mb-10 font-light leading-relaxed max-w-3xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
            >
              {content?.subtitle || 'Find hope, comfort, and spiritual strength through God\'s Word. Your daily source of light in times of darkness.'}
            </motion.p>

            <motion.button
              onClick={() => setCurrentPath('/content')}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold text-lg sm:text-xl shadow-2xl hover:shadow-amber-500/50 transition-all transform"
            >
              Find Your Verse Today
              <ArrowRight className="w-6 h-6" />
            </motion.button>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/50 rounded-full mt-2" />
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-gray-800 mb-4">
              Powerful Features for Your Journey
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to deepen your faith and find daily inspiration
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  whileHover={{ y: -8 }}
                  className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg hover:shadow-2xl transition-all border border-gray-100"
                >
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-gray-800 mb-4">
              How It Works
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              Start your spiritual journey in three simple steps
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, duration: 0.6 }}
                className="relative"
              >
                <div className="bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all">
                  <div className="relative h-48 sm:h-64 overflow-hidden">
                    <img
                      src={step.image}
                      alt={step.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute top-4 left-4 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-amber-600 font-bold text-lg">{step.number}</span>
                    </div>
                  </div>
                  <div className="p-6 sm:p-8">
                    <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-3">
                      {step.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Daily Verse Preview Section */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-gray-800 mb-4">
              Today's Featured Verse
            </h2>
            <p className="text-lg text-gray-600">
              Your daily source of hope and encouragement
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-8 sm:p-12 shadow-2xl border border-amber-100"
          >
            <div className="text-center mb-8">
              <div className="inline-block text-6xl text-amber-200/50 font-serif leading-none mb-4">"</div>
              <p className="text-2xl sm:text-3xl md:text-4xl font-serif text-gray-800 leading-relaxed italic mb-6">
                {todayVerse.text}
              </p>
              <div className="inline-block text-6xl text-amber-200/50 font-serif leading-none rotate-180">"</div>
              <p className="text-xl sm:text-2xl text-amber-600 font-semibold mt-6">
                {todayVerse.reference}
              </p>
            </div>

            <div className="bg-white/60 rounded-xl p-6 mb-8 border border-amber-100">
              <p className="text-gray-700 italic text-center">
                {reflectionPrompts[Math.floor(Math.random() * reflectionPrompts.length)]}
              </p>
            </div>

            <div className="text-center">
              <motion.button
                onClick={() => setCurrentPath('/content')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all"
              >
                Read Full Reflection
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Testimonial/Quote Section */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1920&h=1080&fit=crop&q=80)'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-indigo-800/70 to-purple-900/80" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <Quote className="w-16 h-16 text-amber-300 mx-auto mb-8" />
            <blockquote className="text-3xl sm:text-4xl md:text-5xl font-serif text-white leading-relaxed mb-8 italic">
              "The Lord is my light and my salvation—whom shall I fear? The Lord is the stronghold of my life—of whom shall I be afraid?"
            </blockquote>
            <p className="text-xl sm:text-2xl text-amber-200 font-semibold">
              — Psalm 27:1
            </p>
          </motion.div>
        </div>
      </section>

      {/* Statistics/Impact Section */}
      <section ref={statsRef} className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-gray-800 mb-4">
              Explore Our Rich Collection
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              Discover thousands of verses organized by your spiritual and emotional needs
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-12">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, duration: 0.6 }}
              className="bg-white rounded-2xl p-8 sm:p-10 text-center shadow-xl hover:shadow-2xl transition-all"
            >
              <BookOpen className="w-12 h-12 sm:w-16 sm:h-16 text-amber-600 mx-auto mb-6" />
              <div className="text-4xl sm:text-5xl md:text-6xl font-bold text-amber-600 mb-2">
                {statsInView ? <AnimatedCounter end={totalVerses} /> : '0'}
              </div>
              <p className="text-lg sm:text-xl text-gray-700 font-semibold">Verses Available</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="bg-white rounded-2xl p-8 sm:p-10 text-center shadow-xl hover:shadow-2xl transition-all"
            >
              <BarChart3 className="w-12 h-12 sm:w-16 sm:h-16 text-blue-600 mx-auto mb-6" />
              <div className="text-4xl sm:text-5xl md:text-6xl font-bold text-blue-600 mb-2">
                {statsInView ? <AnimatedCounter end={totalCategories} /> : '0'}
              </div>
              <p className="text-lg sm:text-xl text-gray-700 font-semibold">Categories to Explore</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="bg-white rounded-2xl p-8 sm:p-10 text-center shadow-xl hover:shadow-2xl transition-all"
            >
              <Users className="w-12 h-12 sm:w-16 sm:h-16 text-green-600 mx-auto mb-6" />
              <div className="text-4xl sm:text-5xl md:text-6xl font-bold text-green-600 mb-2">
                {statsInView ? <AnimatedCounter end={1000} /> : '0'}
              </div>
              <p className="text-lg sm:text-xl text-gray-700 font-semibold">Daily Visitors</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Sticky CTA Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-50"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1 }}
      >
        <motion.button
          onClick={() => setCurrentPath('/content')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-6 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-full font-semibold shadow-2xl hover:shadow-amber-500/50 transition-all flex items-center gap-2"
        >
          <Sparkles className="w-5 h-5" />
          <span className="hidden sm:inline">Get Started</span>
          <span className="sm:hidden">Start</span>
        </motion.button>
      </motion.div>
    </div>
  );
}

function ContentPage({ setCurrentPath }: { setCurrentPath: (path: string) => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-800 mb-4">
            Scripture Categories
          </h1>
          <p className="text-xl text-gray-600">
            Explore verses organized by your spiritual and emotional needs
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {categories.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <CategoryCard
                category={category}
                onClick={() => setCurrentPath(`/category/${category.name}`)}
              />
            </motion.div>
          ))}
        </div>

        {/* Today's Light */}
        <TodaysLight />
      </div>
    </div>
  );
}

function CategoryPage({ categoryName, setCurrentPath }: { categoryName: string; setCurrentPath: (path: string) => void }) {
  const category = categories.find(cat => cat.name === categoryName);

  if (!category) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Category not found</h2>
          <button
            onClick={() => setCurrentPath('/content')}
            className="px-6 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
          >
            Back to Categories
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <button
          onClick={() => setCurrentPath('/content')}
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-amber-600 transition-colors"
        >
          ← Back to Categories
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-800 mb-4">
            {category.name}
          </h1>
          <p className="text-xl text-gray-600 mb-2">{category.tagline}</p>
          <p className="text-gray-700">{category.description}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {category.verses.map((verse, index) => (
            <VerseCard
              key={`${verse.reference}-${index}`}
              verse={verse}
              category={category.name}
              index={index}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function BookmarksPage() {
  const { bookmarks, removeBookmark } = useBookmarks();

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-800 mb-8">Bookmarks</h1>
        {bookmarks.length === 0 ? (
          <div className="bg-white p-12 rounded-xl shadow-lg border border-gray-200 text-center">
            <Heart className="w-16 h-16 text-amber-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">No bookmarks yet</h2>
            <p className="text-gray-600 mb-6">Start exploring scriptures and bookmark verses that speak to your heart.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bookmarks.map((bookmark, index) => (
              <motion.div
                key={`${bookmark.reference}-${index}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white p-6 rounded-xl shadow-lg border border-gray-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <span className="text-sm font-semibold text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
                    {bookmark.category}
                  </span>
                  <button
                    onClick={() => removeBookmark(bookmark, bookmark.category)}
                    className="text-rose-500 hover:text-rose-600 transition-colors"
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

function AdminDashboard() {
  const { isAuthenticated, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'categories' | 'verses'>('dashboard');
  const [stats, setStats] = useState<{ totalVerses: number; totalCategories: number; recentVerses: Verse[]; recentCategories: Category[] }>({ 
    totalVerses: 0, 
    totalCategories: 0, 
    recentVerses: [], 
    recentCategories: [] 
  });

  useEffect(() => {
    if (isAuthenticated) {
      initializeStorage();
      loadStats();
    }
  }, [isAuthenticated]);

  const loadStats = () => {
    try {
      const statistics = getStatistics();
      setStats(statistics);
    } catch (error) {
      console.error('Error loading statistics:', error);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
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
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-gray-800">Admin Dashboard</h1>
              <p className="text-sm text-gray-600 mt-1">Manage categories and verses</p>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors text-sm sm:text-base"
            >
              <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 sm:px-6 py-4 font-medium transition-colors border-b-2 whitespace-nowrap text-sm sm:text-base ${
                activeTab === 'dashboard'
                  ? 'text-amber-600 border-amber-600 bg-amber-50/50'
                  : 'text-gray-600 border-transparent hover:text-amber-600 hover:bg-amber-50/30'
              }`}
            >
              <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => setActiveTab('categories')}
              className={`flex items-center gap-2 px-4 sm:px-6 py-4 font-medium transition-colors border-b-2 whitespace-nowrap text-sm sm:text-base ${
                activeTab === 'categories'
                  ? 'text-amber-600 border-amber-600 bg-amber-50/50'
                  : 'text-gray-600 border-transparent hover:text-amber-600 hover:bg-amber-50/30'
              }`}
            >
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Categories</span>
            </button>
            <button
              onClick={() => setActiveTab('verses')}
              className={`flex items-center gap-2 px-4 sm:px-6 py-4 font-medium transition-colors border-b-2 whitespace-nowrap text-sm sm:text-base ${
                activeTab === 'verses'
                  ? 'text-amber-600 border-amber-600 bg-amber-50/50'
                  : 'text-gray-600 border-transparent hover:text-amber-600 hover:bg-amber-50/30'
              }`}
            >
              <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Verses</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Overview</h2>
              
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Verses</p>
                      <p className="text-2xl sm:text-3xl font-bold text-amber-600">{stats.totalVerses}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-lg flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Categories</p>
                      <p className="text-2xl sm:text-3xl font-bold text-blue-600">{stats.totalCategories}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Bookmarks</p>
                      <p className="text-2xl sm:text-3xl font-bold text-green-600">
                        {JSON.parse(localStorage.getItem('bookmarks') || '[]').length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Additions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Verses</h3>
                  {stats.recentVerses.length > 0 ? (
                    <div className="space-y-3">
                      {stats.recentVerses.map((verse: any) => (
                        <div key={verse.id} className="border-l-4 border-amber-400 pl-4 py-2">
                          <p className="text-sm font-semibold text-amber-600">{verse.reference}</p>
                          <p className="text-sm text-gray-600 line-clamp-2">{verse.text}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No verses yet</p>
                  )}
                </div>

                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Categories</h3>
                  {stats.recentCategories.length > 0 ? (
                    <div className="space-y-3">
                      {stats.recentCategories.map((category: any) => (
                        <div key={category.id} className="border-l-4 border-blue-400 pl-4 py-2">
                          <p className="text-sm font-semibold text-blue-600">{category.name}</p>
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

          {activeTab === 'categories' && <AdminCategoryManager onDataChange={loadStats} />}
          {activeTab === 'verses' && <AdminVerseManager onDataChange={loadStats} />}
        </motion.div>
      </main>
    </div>
  );
}

// Main App Component
export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('adminAuth') === 'true';
  });
  const [currentPath, setCurrentPath] = useState('/');

  useEffect(() => {
    // Sync auth state with localStorage
    const auth = localStorage.getItem('adminAuth');
    setIsAuthenticated(auth === 'true');
  }, []);

  const login = (email: string, password: string) => {
    // Use the same password check as before
    if (password === 'admin123') {
      localStorage.setItem('adminAuth', 'true');
      localStorage.setItem('adminEmail', email || 'admin@lightrefuge.com');
      setIsAuthenticated(true);
    }
  };

  const logout = () => {
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminEmail');
    clearAdminSession();
    setIsAuthenticated(false);
    setCurrentPath('/');
  };

  const renderPage = () => {
    if (currentPath.startsWith('/category/')) {
      const categoryName = currentPath.replace('/category/', '');
      return <CategoryPage categoryName={categoryName} setCurrentPath={setCurrentPath} />;
    }

    switch (currentPath) {
      case '/':
        return <LandingPage setCurrentPath={setCurrentPath} />;
      case '/content':
        return <ContentPage setCurrentPath={setCurrentPath} />;
      case '/bookmarks':
        return <BookmarksPage />;
      case '/admin':
        return <AdminDashboard />;
      default:
        return <LandingPage setCurrentPath={setCurrentPath} />;
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      <div className="flex flex-col min-h-screen bg-gray-50">
        <Navbar currentPath={currentPath} setCurrentPath={setCurrentPath} />
        <main className="flex-grow">
          {renderPage()}
        </main>
        <Footer />
        
        {/* Status Indicator */}
        <div className="fixed bottom-4 right-4 z-50">
          <div className={`px-4 py-2 rounded-lg shadow-lg ${
            isAuthenticated 
              ? 'bg-green-500 text-white' 
              : 'bg-gray-500 text-white'
          }`}>
            {isAuthenticated ? '🔓 Logged In' : '🔒 Guest'}
          </div>
        </div>
      </div>
    </AuthContext.Provider>
  );
}
