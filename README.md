# Light & Refuge

Scripture for hard days, organized by what you're going through. React + Vite frontend, Express API, PostgreSQL database. Works on phones and can be installed to the home screen.

## Run it

```bash
npm install
npm run dev
```

- Website: http://localhost:5173
- API: http://localhost:3001
- On your phone (same Wi-Fi): open the **Network** address Vite prints, e.g. `http://192.168.x.x:5173`

On first start the server creates the database and tables, loads the starter categories and verses from `lib/data.ts`, and creates the admin account.

### Production (one port, best for phones)

```bash
npm run build
npm start
```

Open `http://<this-PC-IP>:3001` on your phone. In Chrome (Android), choose **Install app**. In Safari (iPhone), choose **Share → Add to Home Screen**.

> If your phone can't connect, allow Node.js through Windows Firewall on private networks.

## Database

Settings live in `.env` (see `.env.example`):

| Variable | Meaning |
|---|---|
| `DATABASE_URL` | PostgreSQL connection, e.g. `postgres://postgres:PASSWORD@localhost:5432/light_refuge`. The database is created if missing. Leave it unset to use the embedded PGlite database in `./data` (no install needed). |
| `PORT` | API port (default 3001) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | First admin account, used only when no admin exists yet |

Tables: `categories`, `verses`, `landing_content`, `admins`, `sessions`, `page_views`.

## Admin

Click **Login** in the top bar. The dashboard has five tabs:

- **Dashboard**: verse and category totals, page views, and the most visited categories
- **Categories / Verses**: add, edit, hide, or delete content (changes go live immediately)
- **Landing Page**: edit the home page text
- **Settings & Admins**: change your password, create or remove admin accounts, and export or import a JSON backup

You can also create an admin (or reset a forgotten password) from the terminal:

```bash
npm run create-admin -- you@example.com "your-password"
```

## Project layout

```
server/index.js      Express API (public + admin routes, serves dist/ in production)
server/db.js         Connection, schema, seeding, password hashing
src/App.tsx          Pages and admin dashboard
src/api.ts           Frontend API client
src/context/         Scripture data provider (falls back to bundled verses when offline)
public/              PWA manifest, icon, service worker
lib/data.ts          Starter content (seeded into the database)
_unused/             Old Supabase/router code that the app no longer uses
```
