import { useState, useEffect } from 'react';
import { categories as staticCategories, Category } from '../../lib/data';

export function useCategory(name: string) {
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Use static data instead of Supabase
    try {
      setLoading(true);
      const decodedName = decodeURIComponent(name);
      const found = staticCategories.find(
        (cat) => cat.name.toLowerCase() === decodedName.toLowerCase()
      );
      setCategory(found || null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load category'));
    } finally {
      setLoading(false);
    }
  }, [name]);

  return { category, loading, error };
}

