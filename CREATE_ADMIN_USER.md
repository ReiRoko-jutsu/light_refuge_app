# How to Create an Admin User in Supabase

## Step-by-Step Guide

### Step 1: Log into Supabase Dashboard

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Log in with your Supabase account
3. Select your project (the one you created for Light & Refuge)

---

### Step 2: Navigate to Authentication

1. In the left sidebar, look for **"Authentication"** (it has a key icon 🔑)
2. Click on **"Authentication"**
3. You'll see a submenu appear

---

### Step 3: Go to Users Section

1. In the Authentication submenu, click on **"Users"**
2. You'll see a page with a list of users (might be empty if this is your first user)
3. Look for a button that says **"Add user"** or **"Invite"** or **"Create user"** (usually in the top right)

---

### Step 4: Create New User

1. Click the **"Add user"** button (or similar)
2. A modal/popup will appear with options
3. Select **"Create new user"** (NOT "Invite user via email")
4. You'll see a form with fields for:
   - **Email**: Enter your admin email (e.g., `admin@lightrefuge.com` or your personal email)
   - **Password**: Enter a strong password (you'll need to remember this!)
   - **Auto Confirm User**: Make sure this is checked/enabled (so you can login immediately)

---

### Step 5: Fill in the Details

1. **Email field**: 
   - Enter: `admin@lightrefuge.com` (or any email you want to use as admin)
   - Make sure it's a valid email format

2. **Password field**:
   - Enter a strong password (at least 8 characters)
   - **IMPORTANT**: Write this down or save it securely - you'll need it to login!
   - Example: `Admin123!@#` (but use something more secure)

3. **Auto Confirm User** checkbox:
   - ✅ Check this box (this allows you to login immediately without email verification)

---

### Step 6: Create the User

1. Click the **"Create user"** button (usually at the bottom of the modal)
2. Wait a moment - the user will be created
3. You should see a success message
4. The new user will appear in the Users list

---

### Step 7: Verify the User Was Created

1. You should see your new user in the Users table
2. Check that:
   - ✅ Email is correct
   - ✅ User status shows as "Confirmed" or "Active"
   - ✅ Created date is today

---

### Step 8: Save Your Credentials

**IMPORTANT**: Write down or save these credentials:

- **Email**: `[the email you entered]`
- **Password**: `[the password you entered]`

You'll need these to login to the admin dashboard at `/admin`

---

## Visual Guide (What You'll See)

```
Supabase Dashboard
├── Left Sidebar
│   ├── Table Editor
│   ├── SQL Editor
│   ├── 🔑 Authentication  ← Click here
│   │   ├── Users          ← Then click here
│   │   ├── Policies
│   │   └── ...
│   └── ...
│
└── Main Area
    └── Users Page
        └── [Add user] button (top right)
            └── Modal opens
                ├── Email: [enter email]
                ├── Password: [enter password]
                ├── ☑ Auto Confirm User
                └── [Create user] button
```

---

## Alternative Method: Using SQL (Advanced)

If you prefer using SQL, you can also create a user directly:

1. Go to **SQL Editor** in Supabase
2. Run this SQL (replace with your email and password):

```sql
-- Create admin user
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'admin@lightrefuge.com',  -- Change this to your email
  crypt('YourPassword123!', gen_salt('bf')),  -- Change this to your password
  NOW(),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
);
```

**Note**: This method is more complex. The UI method above is recommended.

---

## Troubleshooting

### "User already exists" error
- The email is already registered
- Try a different email or check if you already created this user

### "Password too weak" error
- Use a stronger password (8+ characters, mix of letters, numbers, symbols)

### Can't find "Add user" button
- Make sure you're in the **Users** section (not Policies or other sections)
- Look for buttons like "Invite", "New user", or check the top right corner

### User created but can't login
- Make sure "Auto Confirm User" was checked
- Check that the user status shows "Confirmed" in the Users list
- Try logging in at `/admin` with your email and password

### Need to reset password
- In Supabase: Authentication → Users → Find your user → Click on it → Reset password

---

## Next Steps After Creating User

1. ✅ User created in Supabase
2. Go to your app: `http://localhost:5173/admin`
3. Enter your email and password
4. You should be logged into the admin dashboard!

---

## Quick Checklist

- [ ] Logged into Supabase Dashboard
- [ ] Navigated to Authentication → Users
- [ ] Clicked "Add user" → "Create new user"
- [ ] Entered email and password
- [ ] Checked "Auto Confirm User"
- [ ] Clicked "Create user"
- [ ] Verified user appears in the list
- [ ] Saved email and password securely
- [ ] Ready to login at `/admin`

---

That's it! Once you create the user, you can login to the admin dashboard. 🎉

