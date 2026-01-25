-- ============================================
-- Light & Refuge - Supabase Database Setup
-- ============================================
-- Copy and paste this entire file into your Supabase SQL Editor
-- Go to: Supabase Dashboard → SQL Editor → New Query → Paste → Run

-- ============================================
-- 1. CREATE CATEGORIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  tagline TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT 'from-amber-400 to-orange-500',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

-- Enable Row Level Security
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (for re-running this script)
DROP POLICY IF EXISTS "Public can view active categories" ON categories;
DROP POLICY IF EXISTS "Admins can manage categories" ON categories;

-- Allow public read access to active categories
CREATE POLICY "Public can view active categories"
  ON categories FOR SELECT
  USING (is_active = true);

-- Allow authenticated users to manage categories
CREATE POLICY "Admins can manage categories"
  ON categories FOR ALL
  USING (auth.role() = 'authenticated');

-- ============================================
-- 2. CREATE VERSES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS verses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
  verse_text TEXT NOT NULL,
  reference TEXT NOT NULL,
  reflection TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

-- Enable Row Level Security
ALTER TABLE verses ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public can view verses" ON verses;
DROP POLICY IF EXISTS "Admins can manage verses" ON verses;

-- Allow public read access to verses in active categories
CREATE POLICY "Public can view verses"
  ON verses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM categories
      WHERE categories.id = verses.category_id
      AND categories.is_active = true
    )
  );

-- Allow authenticated users to manage verses
CREATE POLICY "Admins can manage verses"
  ON verses FOR ALL
  USING (auth.role() = 'authenticated');

-- ============================================
-- 3. CREATE ANALYTICS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS analytics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  page_path TEXT NOT NULL,
  category_name TEXT,
  verse_id TEXT,
  view_count INTEGER DEFAULT 1,
  last_viewed TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public can track views" ON analytics;
DROP POLICY IF EXISTS "Admins can view analytics" ON analytics;

-- Allow public to insert analytics (tracking)
CREATE POLICY "Public can track views"
  ON analytics FOR INSERT
  WITH CHECK (true);

-- Allow authenticated users to view analytics
CREATE POLICY "Admins can view analytics"
  ON analytics FOR SELECT
  USING (auth.role() = 'authenticated');

-- ============================================
-- 4. CREATE INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_verses_category_id ON verses(category_id);
CREATE INDEX IF NOT EXISTS idx_analytics_page_path ON analytics(page_path);
CREATE INDEX IF NOT EXISTS idx_analytics_category_name ON analytics(category_name);
CREATE INDEX IF NOT EXISTS idx_categories_is_active ON categories(is_active);

-- ============================================
-- 4. CREATE LANDING CONTENT TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS landing_content (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL DEFAULT 'Light & Refuge',
  subtitle TEXT NOT NULL,
  mission TEXT NOT NULL,
  light_meaning TEXT NOT NULL,
  refuge_meaning TEXT NOT NULL,
  cta_text TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

-- Enable Row Level Security
ALTER TABLE landing_content ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public can view active landing content" ON landing_content;
DROP POLICY IF EXISTS "Admins can manage landing content" ON landing_content;

-- Allow public read access to active content
CREATE POLICY "Public can view active landing content"
  ON landing_content FOR SELECT
  USING (is_active = true);

-- Allow authenticated users to manage landing content
CREATE POLICY "Admins can manage landing content"
  ON landing_content FOR ALL
  USING (auth.role() = 'authenticated');

-- ============================================
-- SETUP COMPLETE!
-- ============================================
-- Next steps:
-- 1. Go to Authentication → Users → Add user (create your admin account)
-- 2. Test the admin dashboard at: http://localhost:5173/admin
-- 3. Login with your admin credentials at: http://localhost:5173/loginAdmin

