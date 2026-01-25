# Supabase Setup Guide for Light & Refuge

## Quick Start: Accessing the Admin Dashboard

### Option 1: Without Supabase (Static Data Only)
If you haven't set up Supabase yet, the app will work with static data:
- **Admin Dashboard**: Not available (requires Supabase)
- **Public Pages**: Work normally with static data

### Option 2: With Supabase (Full Features)
Once Supabase is configured, access the admin at:
- **URL**: `http://localhost:5173/admin` (or your deployed URL + `/admin`)
- **Login**: Use the email/password you create in Supabase Auth

---

## Step-by-Step Supabase Setup

### 1. Create a Supabase Project

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in:
   - **Name**: `light-refuge` (or any name)
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Choose closest to you
5. Click "Create new project"
6. Wait 2-3 minutes for setup to complete

### 2. Get Your API Keys

1. In your Supabase project, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (under "Project URL")
   - **anon public** key (under "Project API keys")

### 3. Create Environment Variables

1. In your project root, create a `.env` file (copy from `.env.example`)
2. Add your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

3. Restart your dev server (`npm run dev`)

### 4. Set Up Database Tables

Run these SQL commands in your Supabase SQL Editor:

#### Create Categories Table
```sql
CREATE TABLE categories (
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

-- Allow public read access to active categories
CREATE POLICY "Public can view active categories"
  ON categories FOR SELECT
  USING (is_active = true);

-- Allow authenticated users to manage categories
CREATE POLICY "Admins can manage categories"
  ON categories FOR ALL
  USING (auth.role() = 'authenticated');
```

#### Create Verses Table
```sql
CREATE TABLE verses (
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

-- Allow public read access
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
```

#### Create Analytics Table
```sql
CREATE TABLE analytics (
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

-- Allow public to insert analytics
CREATE POLICY "Public can track views"
  ON analytics FOR INSERT
  WITH CHECK (true);

-- Allow authenticated users to view analytics
CREATE POLICY "Admins can view analytics"
  ON analytics FOR SELECT
  USING (auth.role() = 'authenticated');
```

### 5. Create an Admin User

1. In Supabase, go to **Authentication** → **Users**
2. Click "Add user" → "Create new user"
3. Enter:
   - **Email**: Your admin email (e.g., `admin@lightrefuge.com`)
   - **Password**: Choose a strong password
4. Click "Create user"
5. **Save these credentials** - you'll use them to log into the admin dashboard

### 6. Seed Initial Data (Optional)

You can manually add categories and verses through the admin dashboard, or run this SQL to seed some initial data:

```sql
-- Insert a sample category
INSERT INTO categories (title, description, icon, tagline, color, is_active)
VALUES (
  'Hope in Dark Times',
  'When you feel overwhelmed by darkness, these verses remind you that light always exists and hope is never lost.',
  '🕊️',
  'When everything feels impossible',
  'from-amber-400 to-orange-500',
  true
);

-- Get the category ID and insert a verse
INSERT INTO verses (category_id, verse_text, reference)
SELECT 
  id,
  'The Lord is my light and my salvation—whom shall I fear?',
  'Psalm 27:1'
FROM categories
WHERE title = 'Hope in Dark Times'
LIMIT 1;
```

---

## Accessing the Admin Dashboard

### Local Development
1. Start your dev server: `npm run dev`
2. Navigate to: `http://localhost:5173/admin`
3. You'll be redirected to `/admin/login`
4. Enter your admin email and password
5. After login, you'll see the dashboard

### Production/Deployment
1. Make sure your `.env` variables are set in your hosting platform (Vercel, Netlify, etc.)
2. Navigate to: `https://your-domain.com/admin`
3. Login with your admin credentials

---

## Admin Dashboard Features

Once logged in, you can:

1. **Categories Tab**:
   - View all categories
   - Create new categories
   - Edit existing categories
   - Toggle category visibility (active/inactive)
   - Delete categories

2. **Verses Tab**:
   - View all verses
   - Create new verses
   - Edit existing verses
   - Delete verses
   - Assign verses to categories

3. **Analytics Tab**:
   - View total page views
   - See most popular categories
   - Track page view statistics

---

## Troubleshooting

### "Supabase is not configured" message
- Check that your `.env` file exists and has the correct variables
- Restart your dev server after adding environment variables
- Verify the variable names start with `VITE_`

### Can't log in to admin
- Verify the user exists in Supabase Authentication
- Check that email/password are correct
- Ensure Row Level Security policies allow authenticated access

### Data not showing
- Check that categories have `is_active = true`
- Verify verses are linked to active categories
- Check browser console for errors

### Analytics not tracking
- Analytics table must exist in Supabase
- Check RLS policies allow public inserts
- Verify Supabase is configured correctly

---

## Security Notes

- The admin dashboard is protected by authentication
- Only users created in Supabase Auth can access it
- Row Level Security (RLS) policies protect your data
- Public users can only read active categories and their verses
- Only authenticated admins can create/edit/delete content

---

## Next Steps

1. Set up Supabase following the steps above
2. Create your admin user
3. Access `/admin` and start managing content!
4. All changes will be reflected immediately on the public site

