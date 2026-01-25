import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Eye, TrendingUp } from 'lucide-react';

export default function AdminAnalytics() {
  const [pageViews, setPageViews] = useState<any[]>([]);
  const [totalViews, setTotalViews] = useState(0);

  useEffect(() => {
    // Load analytics from localStorage
    try {
      const views = JSON.parse(localStorage.getItem('pageViews') || '[]');
      setPageViews(views);
      setTotalViews(views.length);
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  }, []);

  // Group by path
  const viewsByPath = pageViews.reduce((acc: any, view: any) => {
    const path = view.path || '/';
    acc[path] = (acc[path] || 0) + 1;
    return acc;
  }, {});

  const sortedPaths = Object.entries(viewsByPath)
    .map(([path, count]) => ({ path, count: count as number }))
    .sort((a, b) => b.count - a.count);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-serif text-gray-800">Analytics</h2>
        <p className="text-sm text-gray-600 mt-1">Simple page view tracking (stored in browser localStorage)</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-100 rounded-lg">
              <Eye className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Views</p>
              <p className="text-2xl font-bold text-gray-800">{totalViews}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Unique Pages</p>
              <p className="text-2xl font-bold text-gray-800">{sortedPaths.length}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Most Viewed</p>
              <p className="text-lg font-bold text-gray-800 truncate">
                {sortedPaths[0]?.path || 'N/A'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Page Views List */}
      <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200">
        <h3 className="text-xl font-serif text-gray-800 mb-4">Page Views by Path</h3>
        {sortedPaths.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No page views tracked yet</p>
        ) : (
          <div className="space-y-2">
            {sortedPaths.map((item, index) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <span className="font-medium text-gray-800">{item.path}</span>
                <span className="text-amber-600 font-semibold">{item.count} views</span>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
