import { useState, useEffect } from 'react';
import { categories as staticCategories, Category } from '../../lib/data';

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Use static data instead of Supabase
    try {
      setLoading(true);
      setCategories(staticCategories);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load categories'));
    } finally {
      setLoading(false);
    }
  }, []);

  return { categories, loading, error };
}

