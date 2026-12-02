import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function useAnalytics() {
  const location = useLocation();

  useEffect(() => {
    // Track page view on route change (using localStorage for simple tracking)
    const path = location.pathname;
    
    // Extract category name if on category page
    const categoryMatch = path.match(/^\/category\/(.+)$/);
    const categoryName = categoryMatch ? decodeURIComponent(categoryMatch[1]) : undefined;

    // Simple tracking using localStorage (optional, non-blocking)
    try {
      const views = JSON.parse(localStorage.getItem('pageViews') || '[]');
      views.push({ path, categoryName, timestamp: Date.now() });
      // Keep only last 100 views
      if (views.length > 100) views.shift();
      localStorage.setItem('pageViews', JSON.stringify(views));
    } catch (err) {
      // Silently fail if localStorage is not available
    }
  }, [location]);
}

