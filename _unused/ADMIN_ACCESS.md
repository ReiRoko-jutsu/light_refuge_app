# How to Access the Admin Dashboard

## Quick Access

**URL**: Navigate to `/admin` in your browser
- Local: `http://localhost:5173/admin`
- Production: `https://your-domain.com/admin`

You'll be automatically redirected to `/admin/login` if not authenticated.

---

## Setup Required (First Time Only)

### 1. Set Up Supabase (5 minutes)

1. **Create account**: Go to [https://app.supabase.com](https://app.supabase.com)
2. **Create project**: Click "New Project" → Fill details → Wait 2-3 minutes
3. **Get API keys**: Settings → API → Copy "Project URL" and "anon public" key
4. **Create `.env` file** in project root:
   ```env
   VITE_SUPABASE_URL=your_project_url_here
   VITE_SUPABASE_ANON_KEY=your_anon_key_here
   ```
5. **Set up database**: See `SUPABASE_SETUP.md` for SQL scripts
6. **Create admin user**: Authentication → Users → Add user

### 2. Restart Dev Server

```bash
npm run dev
```

### 3. Login

1. Go to `http://localhost:5173/admin`
2. Enter your admin email and password
3. You're in! 🎉

---

## Without Supabase (Static Mode)

If you haven't set up Supabase:
- ✅ Public pages work normally (using static data)
- ❌ Admin dashboard is not available
- The app gracefully falls back to static data

---

## Admin Features

Once logged in, you can:

- **Manage Categories**: Create, edit, delete, toggle visibility
- **Manage Verses**: Add, edit, delete verses for each category
- **View Analytics**: See page views, popular categories, statistics

All changes appear immediately on the public site!

---

## Need Help?

See `SUPABASE_SETUP.md` for detailed setup instructions.

