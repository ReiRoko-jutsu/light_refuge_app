import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, FileText, BarChart3, LogOut, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdminLandingContent from '../../components/admin/AdminLandingContent';
import AdminCategories from '../../components/admin/AdminCategories';
import AdminVerses from '../../components/admin/AdminVerses';
import AdminAnalytics from '../../components/admin/AdminAnalytics';

type Tab = 'landing' | 'categories' | 'verses' | 'analytics';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('landing');
  const [adminEmail, setAdminEmail] = useState<string>('');
  const navigate = useNavigate();

  // Check authentication from localStorage
  useEffect(() => {
    const auth = localStorage.getItem('adminAuth');
    const email = localStorage.getItem('adminEmail') || 'admin@lightrefuge.com';
    
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AdminDashboard.tsx:15',message:'AdminDashboard checking auth',data:{isAuth:auth === 'true',email},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    
    if (auth !== 'true') {
      navigate('/loginAdmin', { replace: true });
    } else {
      setAdminEmail(email);
    }
  }, [navigate]);

  const handleSignOut = () => {
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminEmail');
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AdminDashboard.tsx:25',message:'AdminDashboard sign out',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    navigate('/admin/login');
  };

  // Show loading while checking auth
  if (!adminEmail) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'landing' as Tab, label: 'Landing Page', icon: Home },
    { id: 'categories' as Tab, label: 'Categories', icon: BookOpen },
    { id: 'verses' as Tab, label: 'Verses', icon: FileText },
    { id: 'analytics' as Tab, label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-serif text-gray-800">Admin Dashboard</h1>
              <p className="text-sm text-gray-600">{adminEmail}</p>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors border-b-2 ${
                    isActive
                      ? 'text-amber-600 border-amber-600 bg-amber-50/50'
                      : 'text-gray-600 border-transparent hover:text-amber-600 hover:bg-amber-50/30'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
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
          {activeTab === 'landing' && <AdminLandingContent />}
          {activeTab === 'categories' && <AdminCategories />}
          {activeTab === 'verses' && <AdminVerses />}
          {activeTab === 'analytics' && <AdminAnalytics />}
        </motion.div>
      </main>
    </div>
  );
}

