# Quick Setup Guide - Admin Dashboard

Since you've already added Supabase links and env variables, follow these steps:

## ✅ Step 1: Set Up Database Tables

1. **Open Supabase Dashboard**: Go to [https://app.supabase.com](https://app.supabase.com)
2. **Open SQL Editor**: Click "SQL Editor" in the left sidebar
3. **Create New Query**: Click "New query"
4. **Copy SQL File**: Open `supabase-setup.sql` in your project
5. **Paste & Run**: Copy the entire contents and paste into SQL Editor, then click "Run" (or press Ctrl+Enter)

This creates:
- ✅ `categories` table
- ✅ `verses` table  
- ✅ `analytics` table
- ✅ Security policies (RLS)
- ✅ Indexes for performance

## ✅ Step 2: Create Admin User

1. **Go to Authentication**: In Supabase dashboard, click "Authentication" → "Users"
2. **Add User**: Click "Add user" → "Create new user"
3. **Enter Details**:
   - **Email**: `admin@lightrefuge.com` (or your email)
   - **Password**: Choose a strong password (save it!)
4. **Create**: Click "Create user"
5. **Save Credentials**: Write down your email and password - you'll need them to login!

## ✅ Step 3: (Optional) Seed Initial Data

If you want sample categories and verses:

1. **Open SQL Editor** again
2. **Open** `supabase-seed-data.sql`
3. **Copy & Paste** into SQL Editor
4. **Run** the query

This adds 8 sample categories and some verses. You can also add content through the admin dashboard instead.

## ✅ Step 4: Verify Setup

1. **Start your dev server** (if not running):
   ```bash
   npm run dev
   ```

2. **Check Setup Status**:
   - Go to: `http://localhost:5173/setup`
   - This page will verify everything is configured correctly
   - All checks should show green ✅

## ✅ Step 5: Access Admin Dashboard

1. **Navigate to**: `http://localhost:5173/admin`
2. **Login** with the email and password you created in Step 2
3. **You're in!** 🎉

---

## Troubleshooting

### "Supabase is not configured" error
- Check your `.env` file has:
  ```env
  VITE_SUPABASE_URL=your_url_here
  VITE_SUPABASE_ANON_KEY=your_key_here
  ```
- Restart your dev server after adding env variables

### "Table does not exist" error
- Make sure you ran `supabase-setup.sql` in Supabase SQL Editor
- Check for any errors in the SQL Editor output

### Can't login to admin
- Verify the user exists in Supabase Authentication → Users
- Make sure you're using the correct email and password
- Try creating a new user if needed

### Setup page shows errors
- Go to `/setup` to see detailed error messages
- Each check will tell you what's missing

---

## What's Next?

Once everything is set up:

1. **Login** at `/admin`
2. **Manage Categories**: Create, edit, delete categories
3. **Manage Verses**: Add verses to each category
4. **View Analytics**: See page views and statistics
5. **All changes appear immediately** on the public site!

---

## Files Created

- `supabase-setup.sql` - Complete database setup (run this first!)
- `supabase-seed-data.sql` - Optional sample data
- `/setup` route - Verification page to check your setup

Good luck! 🚀

