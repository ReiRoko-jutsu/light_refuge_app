import { useState, useEffect } from 'react';
import { Verse } from '../../lib/data';

export interface BookmarkedVerse extends Verse {
  category: string;
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<BookmarkedVerse[]>(() => {
    const stored = localStorage.getItem('bookmarks');
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  const isBookmarked = (verse: Verse, category: string): boolean => {
    return bookmarks.some(
      b => b.text === verse.text && b.reference === verse.reference && b.category === category
    );
  };

  const toggleBookmark = (verse: Verse, category: string) => {
    setBookmarks(prev => {
      const index = prev.findIndex(
        b => b.text === verse.text && b.reference === verse.reference && b.category === category
      );
      
      if (index > -1) {
        return prev.filter((_, i) => i !== index);
      } else {
        return [...prev, { ...verse, category }];
      }
    });
  };

  const removeBookmark = (verse: Verse, category: string) => {
    setBookmarks(prev =>
      prev.filter(
        b => !(b.text === verse.text && b.reference === verse.reference && b.category === category)
      )
    );
  };

  return {
    bookmarks,
    isBookmarked,
    toggleBookmark,
    removeBookmark
  };
}

