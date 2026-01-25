import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Heart, BookOpen, Sparkles, LogIn, LogOut } from 'lucide-react';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check authentication status
  useEffect(() => {
    const checkAuth = () => {
      const auth = localStorage.getItem('adminAuth');
      const isAuth = auth === 'true';
      console.log('[DEBUG] Navbar checkAuth:', { auth, isAuth, willSetTo: isAuth });
      setIsAuthenticated(isAuth);
      
      // #region agent log
      fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Navbar.tsx:18',message:'Navbar auth check',data:{auth,isAuth,pathname:location.pathname},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'K'})}).catch(()=>{});
      // #endregion
    };
    
    checkAuth();
    // Listen for storage changes (e.g., login from another tab)
    window.addEventListener('storage', checkAuth);
    // Also check on mount
    const interval = setInterval(checkAuth, 1000);
    
    return () => {
      window.removeEventListener('storage', checkAuth);
      clearInterval(interval);
    };
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminEmail');
    setIsAuthenticated(false);
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Navbar.tsx:30',message:'Logout from navbar',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'I'})}).catch(()=>{});
    // #endregion
  };

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/content', label: 'Scriptures', icon: BookOpen },
    { path: '/bookmarks', label: 'Bookmarks', icon: Heart }
  ];

  // #region agent log
  useEffect(() => {
    console.log('[DEBUG] Navbar render:', { isAuthenticated, pathname: location.pathname, willShowLogin: !isAuthenticated });
    fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Navbar.tsx:53',message:'Navbar rendering',data:{isAuthenticated,pathname:location.pathname,willShowLogin:!isAuthenticated},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'M'})}).catch(()=>{});
    
    // Check if login button exists in DOM
    setTimeout(() => {
      const loginButton = document.querySelector('[data-testid="login-button"]');
      const loginButtonVisible = loginButton && window.getComputedStyle(loginButton).display !== 'none';
      console.log('[DEBUG] Login button DOM check:', { exists: !!loginButton, visible: loginButtonVisible, isAuthenticated });
      fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Navbar.tsx:58',message:'Login button DOM check',data:{exists:!!loginButton,visible:loginButtonVisible,isAuthenticated,pathname:location.pathname},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'M'})}).catch(()=>{});
    }, 100);
  }, [isAuthenticated, location.pathname]);
  // #endregion

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
              transition={{ duration: 0.5 }}
            >
              <Sparkles className="w-6 h-6 text-amber-600" />
            </motion.div>
            <span className="text-xl font-serif font-semibold text-gray-800 group-hover:text-amber-600 transition-colors">
              Light & Refuge
            </span>
          </Link>

          <div className="flex items-center gap-1 flex-wrap">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || 
                              (item.path === '/' && location.pathname === '/') ||
                              (item.path === '/content' && location.pathname.startsWith('/category'));
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="relative"
                >
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                      isActive
                        ? 'text-amber-600 bg-amber-50'
                        : 'text-gray-700 hover:text-amber-600 hover:bg-amber-50/50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="hidden sm:inline">{item.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute inset-0 bg-amber-50 rounded-lg -z-10"
                        initial={false}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    )}
                  </motion.div>
                </Link>
              );
            })}
            
            {/* Login/Logout Button */}
            <div className="ml-2 flex items-center shrink-0">
              {isAuthenticated ? (
                <>
                  {location.pathname !== '/admin' && (
                    <motion.button
                      onClick={() => navigate('/admin')}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-gray-700 hover:text-amber-600 hover:bg-amber-50/50 transition-colors"
                      title="Go to Admin"
                    >
                      <LogIn className="w-5 h-5" />
                      <span className="hidden sm:inline">Admin</span>
                    </motion.button>
                  )}
                  <motion.button
                    onClick={handleLogout}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-gray-700 hover:text-rose-600 hover:bg-rose-50/50 transition-colors"
                    title="Sign Out"
                  >
                    <LogOut className="w-5 h-5" />
                    <span className="hidden sm:inline">Sign Out</span>
                  </motion.button>
                </>
              ) : (
                <>
                  {/* #region agent log */}
                  {(() => {
                    console.log('[DEBUG] Login button should render - isAuthenticated:', isAuthenticated, 'pathname:', location.pathname);
                    fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Navbar.tsx:140',message:'Login button rendering check',data:{isAuthenticated,pathname:location.pathname,shouldRender:!isAuthenticated},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'M'})}).catch(()=>{});
                    return null;
                  })()}
                  {/* #endregion */}
                  <Link to="/admin/login">
                    <motion.button
                      onClick={() => {
                        console.log('[DEBUG] Login button clicked - navigating to /admin/login');
                        // #region agent log
                        fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Navbar.tsx:150',message:'Login button clicked - navigating',data:{pathname:location.pathname},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'M'})}).catch(()=>{});
                        // #endregion
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 transition-colors shadow-md hover:shadow-lg"
                      title="Admin Login"
                      data-testid="login-button"
                      style={{ display: 'flex', visibility: 'visible', opacity: 1 }}
                    >
                      <LogIn className="w-5 h-5" />
                      <span>Login</span>
                    </motion.button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
