import { useState, FormEvent, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, Shield, ArrowLeft } from 'lucide-react';

// Static admin credentials (simple password check)
const ADMIN_PASSWORD = 'admin123'; // Change this to your desired password

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Check if already authenticated
  useEffect(() => {
    const auth = localStorage.getItem('adminAuth');
    if (auth === 'true') {
      navigate('/admin', { replace: true });
    }
    
    // #region agent log
    console.log('[DEBUG] AdminLoginPage rendered, path:', location.pathname);
    fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AdminLoginPage.tsx:20',message:'AdminLoginPage component rendered',data:{pathname:location.pathname,alreadyAuth:auth === 'true'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'M'})}).catch((err)=>{console.error('[DEBUG] Log fetch failed:',err);});
    // #endregion
  }, [location.pathname, navigate]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AdminLoginPage.tsx:32',message:'Login attempt',data:{email,passwordLength:password.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'M'})}).catch(()=>{});
    // #endregion

    // Simple static password check
    if (password === ADMIN_PASSWORD) {
      // Store auth in localStorage
      localStorage.setItem('adminAuth', 'true');
      localStorage.setItem('adminEmail', email || 'admin@lightrefuge.com');
      
      // #region agent log
      fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AdminLoginPage.tsx:40',message:'Login successful, redirecting',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'M'})}).catch(()=>{});
      // #endregion
      
      navigate('/admin', { replace: true });
    } else {
      setError('Invalid password. Please try again.');
      // #region agent log
      fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AdminLoginPage.tsx:46',message:'Login failed - invalid password',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'M'})}).catch(()=>{});
      // #endregion
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50 px-4 py-12">
      {/* Back to Home Link */}
      <Link
        to="/"
        className="absolute top-4 left-4 flex items-center gap-2 text-gray-600 hover:text-amber-600 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="hidden sm:inline">Back to Home</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-200">
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full mb-4"
            >
              <Shield className="w-8 h-8 text-white" />
            </motion.div>
            <h1 className="text-3xl font-serif text-gray-800 mb-2">
              Admin Access
            </h1>
            <p className="text-gray-600">
              Sign in to manage content and settings
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-2"
            >
              <Lock className="w-5 h-5" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors"
                  placeholder="admin@lightrefuge.com"
                  autoFocus
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors"
                  placeholder="Enter your password"
                  disabled={loading}
                />
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                  />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <Shield className="w-5 h-5" />
                  <span>Sign In</span>
                </>
              )}
            </motion.button>
          </form>

          {/* Footer Note */}
          <div className="mt-6 pt-6 border-t border-gray-200 text-center">
            <p className="text-xs text-gray-500">
              Secure admin access for content management
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

