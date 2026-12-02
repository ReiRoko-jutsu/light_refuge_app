// Local Storage Utility Functions for Admin Panel

export interface Verse {
  id: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
  category: string;
  reflection: string;
  reference: string;
  meanTime: number; // minutes
  dateAdded: string;
  lastModified: string;
  isActive?: boolean; // Enable/disable verse
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  tagline: string;
  dateAdded: string;
  lastModified: string;
}

export interface AdminCredentials {
  email: string;
  password: string; // In production, this should be hashed
}

export interface AdminSession {
  email: string;
  loginTime: string;
  lastActivity: string;
}

// Storage Keys
const STORAGE_KEYS = {
  VERSES: 'bible_verses',
  CATEGORIES: 'bible_categories',
  ADMIN_CREDENTIALS: 'admin_credentials',
  ADMIN_SESSION: 'admin_session',
} as const;

// Parse reference to extract book, chapter, verse
function parseReference(reference: string): { book: string; chapter: number; verse: number } {
  // Format: "Book Chapter:Verse" or "Book Chapter:Verse-Verse"
  const match = reference.match(/^(.+?)\s+(\d+):(\d+)/);
  if (match) {
    return {
      book: match[1].trim(),
      chapter: parseInt(match[2]),
      verse: parseInt(match[3]),
    };
  }
  // Fallback
  return { book: 'Unknown', chapter: 1, verse: 1 };
}

// Migrate static data to local storage
export async function migrateStaticDataToLocalStorage() {
  try {
    // Check if migration has been done
    const migrationKey = 'bible_data_migrated';
    if (localStorage.getItem(migrationKey) === 'true') {
      return; // Already migrated
    }

    // Import static categories - use dynamic import for ES modules
    const module = await import('../../lib/data');
    const staticCategories = module.categories;
    
    const existingCategories = getAllCategories();
    const existingVerses = getAllVerses();
    
    // Create a map of existing categories by name to avoid duplicates
    const categoryMap = new Map(existingCategories.map(cat => [cat.name.toLowerCase(), cat]));
    
    let categoriesAdded = 0;
    let versesAdded = 0;
    
    // Migrate categories
    staticCategories.forEach((staticCat: any) => {
      const catNameLower = staticCat.name.toLowerCase();
      if (!categoryMap.has(catNameLower)) {
        const newCategory: Category = {
          id: `category_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: staticCat.name,
          description: staticCat.description,
          icon: staticCat.icon,
          color: staticCat.color,
          tagline: staticCat.tagline,
          dateAdded: new Date().toISOString(),
          lastModified: new Date().toISOString(),
          isActive: true,
        };
        existingCategories.push(newCategory);
        categoryMap.set(catNameLower, newCategory);
        categoriesAdded++;
      }
    });
    
    // Create a map of existing verses by reference to avoid duplicates
    const verseMap = new Map(existingVerses.map(verse => [verse.reference.toLowerCase(), verse]));
    
    // Migrate verses
    staticCategories.forEach((staticCat: any) => {
      staticCat.verses.forEach((staticVerse: any) => {
        const refLower = staticVerse.reference.toLowerCase();
        if (!verseMap.has(refLower)) {
          const parsed = parseReference(staticVerse.reference);
          const newVerse: Verse = {
            id: `verse_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            book: parsed.book,
            chapter: parsed.chapter,
            verse: parsed.verse,
            text: staticVerse.text,
            category: staticCat.name,
            reflection: '',
            reference: staticVerse.reference,
            meanTime: 3, // Default reading time
            dateAdded: new Date().toISOString(),
            lastModified: new Date().toISOString(),
            isActive: true,
          };
          existingVerses.push(newVerse);
          verseMap.set(refLower, newVerse);
          versesAdded++;
        }
      });
    });
    
    // Save migrated data
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(existingCategories));
    localStorage.setItem(STORAGE_KEYS.VERSES, JSON.stringify(existingVerses));
    localStorage.setItem(migrationKey, 'true');
    
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/dace4065-0167-4aa5-b9b5-421781e5fad5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'localStorage.ts:139',message:'Migration completed',data:{categoriesAdded,versesAdded,totalCategories:existingCategories.length,totalVerses:existingVerses.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    
    console.log('Static data migrated to local storage', {
      categoriesAdded,
      versesAdded,
      totalCategories: existingCategories.length,
      totalVerses: existingVerses.length
    });
  } catch (error) {
    console.error('Error migrating static data:', error);
    // Don't throw - allow app to continue
  }
}

// Initialize default data if not exists
export function initializeStorage() {
  try {
    // Initialize verses if empty
    if (!localStorage.getItem(STORAGE_KEYS.VERSES)) {
      localStorage.setItem(STORAGE_KEYS.VERSES, JSON.stringify([]));
    }

    // Initialize categories if empty
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify([]));
    }

    // Initialize admin credentials if empty (default: admin@lightrefuge.com / admin123)
    if (!localStorage.getItem(STORAGE_KEYS.ADMIN_CREDENTIALS)) {
      const defaultCredentials: AdminCredentials = {
        email: 'admin@lightrefuge.com',
        password: 'admin123',
      };
      localStorage.setItem(STORAGE_KEYS.ADMIN_CREDENTIALS, JSON.stringify(defaultCredentials));
    }

    // Migrate static data on first admin access (async, don't await)
    migrateStaticDataToLocalStorage().catch(err => console.error('Migration failed:', err));
  } catch (error) {
    console.error('Error initializing storage:', error);
    throw new Error('Failed to initialize local storage');
  }
}

// Verse CRUD Operations
export function getAllVerses(): Verse[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.VERSES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading verses:', error);
    return [];
  }
}

export function getVerseById(id: string): Verse | null {
  const verses = getAllVerses();
  return verses.find(v => v.id === id) || null;
}

export function addVerse(verse: Omit<Verse, 'id' | 'dateAdded' | 'lastModified'>): Verse {
  try {
    const verses = getAllVerses();
    
    // Check for duplicate reference
    const reference = verse.reference || `${verse.book} ${verse.chapter}:${verse.verse}`;
    if (verses.some(v => v.reference === reference)) {
      throw new Error('A verse with this reference already exists');
    }
    
    const newVerse: Verse = {
      ...verse,
      id: `verse_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      dateAdded: new Date().toISOString(),
      lastModified: new Date().toISOString(),
      reference: reference,
      isActive: verse.isActive !== undefined ? verse.isActive : true,
    };
    verses.push(newVerse);
    localStorage.setItem(STORAGE_KEYS.VERSES, JSON.stringify(verses));
    return newVerse;
  } catch (error) {
    console.error('Error adding verse:', error);
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      throw new Error('Storage quota exceeded. Please free up space or export data.');
    }
    throw error instanceof Error ? error : new Error('Failed to add verse');
  }
}

export function updateVerse(id: string, updates: Partial<Omit<Verse, 'id' | 'dateAdded'>>): Verse {
  try {
    const verses = getAllVerses();
    const index = verses.findIndex(v => v.id === id);
    if (index === -1) {
      throw new Error('Verse not found');
    }
    verses[index] = {
      ...verses[index],
      ...updates,
      lastModified: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.VERSES, JSON.stringify(verses));
    return verses[index];
  } catch (error) {
    console.error('Error updating verse:', error);
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      throw new Error('Storage quota exceeded. Please free up space or export data.');
    }
    throw error instanceof Error ? error : new Error('Failed to update verse');
  }
}

export function deleteVerse(id: string): void {
  try {
    const verses = getAllVerses();
    const filtered = verses.filter(v => v.id !== id);
    localStorage.setItem(STORAGE_KEYS.VERSES, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting verse:', error);
    throw new Error('Failed to delete verse');
  }
}

// Category CRUD Operations
export function getAllCategories(): Category[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading categories:', error);
    return [];
  }
}

export function getCategoryById(id: string): Category | null {
  const categories = getAllCategories();
  return categories.find(c => c.id === id) || null;
}

export function addCategory(category: Omit<Category, 'id' | 'dateAdded' | 'lastModified'>): Category {
  try {
    const categories = getAllCategories();
    
    // Check for duplicate name
    if (categories.some(cat => cat.name.toLowerCase() === category.name.toLowerCase())) {
      throw new Error('A category with this name already exists');
    }
    
    const newCategory: Category = {
      ...category,
      id: `category_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      dateAdded: new Date().toISOString(),
      lastModified: new Date().toISOString(),
      isActive: category.isActive !== undefined ? category.isActive : true,
    };
    categories.push(newCategory);
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    return newCategory;
  } catch (error) {
    console.error('Error adding category:', error);
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      throw new Error('Storage quota exceeded. Please free up space or export data.');
    }
    throw error instanceof Error ? error : new Error('Failed to add category');
  }
}

export function updateCategory(id: string, updates: Partial<Omit<Category, 'id' | 'dateAdded'>>): Category {
  try {
    const categories = getAllCategories();
    const index = categories.findIndex(c => c.id === id);
    if (index === -1) {
      throw new Error('Category not found');
    }
    categories[index] = {
      ...categories[index],
      ...updates,
      lastModified: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    return categories[index];
  } catch (error) {
    console.error('Error updating category:', error);
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      throw new Error('Storage quota exceeded. Please free up space or export data.');
    }
    throw error instanceof Error ? error : new Error('Failed to update category');
  }
}

export function deleteCategory(id: string): void {
  try {
    const categories = getAllCategories();
    const filtered = categories.filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting category:', error);
    throw new Error('Failed to delete category');
  }
}

// Admin Session Management
export function setAdminSession(email: string): void {
  const session: AdminSession = {
    email,
    loginTime: new Date().toISOString(),
    lastActivity: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(session));
}

export function getAdminSession(): AdminSession | null {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function updateAdminSessionActivity(): void {
  const session = getAdminSession();
  if (session) {
    session.lastActivity = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(session));
  }
}

export function clearAdminSession(): void {
  localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
}

// Admin Credentials
export function verifyAdminCredentials(email: string, password: string): boolean {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ADMIN_CREDENTIALS);
    if (!data) return false;
    const credentials: AdminCredentials = JSON.parse(data);
    return credentials.email === email && credentials.password === password;
  } catch {
    return false;
  }
}

export function updateAdminCredentials(email: string, password: string): void {
  const credentials: AdminCredentials = { email, password };
  localStorage.setItem(STORAGE_KEYS.ADMIN_CREDENTIALS, JSON.stringify(credentials));
}

// Export/Import Functions
export function exportData(): { verses: Verse[]; categories: Category[] } {
  return {
    verses: getAllVerses(),
    categories: getAllCategories(),
  };
}

export function importData(data: { verses: Verse[]; categories: Category[] }): void {
  try {
    if (data.verses && Array.isArray(data.verses)) {
      localStorage.setItem(STORAGE_KEYS.VERSES, JSON.stringify(data.verses));
    }
    if (data.categories && Array.isArray(data.categories)) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(data.categories));
    }
  } catch (error) {
    console.error('Error importing data:', error);
    throw new Error('Failed to import data');
  }
}

// Get statistics
export function getStatistics() {
  const verses = getAllVerses();
  const categories = getAllCategories();
  
  return {
    totalVerses: verses.length,
    totalCategories: categories.length,
    recentVerses: verses
      .sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime())
      .slice(0, 5),
    recentCategories: categories
      .sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime())
      .slice(0, 5),
  };
}

