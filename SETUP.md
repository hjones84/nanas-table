# Nana's Table — Setup Guide

Follow these steps in order. Each step includes exactly where to click.

---

## Step 1: Create a Supabase Account (Free)

1. Go to **supabase.com**
2. Click **"Start your project"** → Sign up with GitHub (or create an account with email)
3. Click **"New Project"**
4. Name it: `nanas-table`
5. Create a strong database password (save it somewhere safe)
6. Choose the region closest to you
7. Click **"Create new project"** and wait about 2 minutes for it to finish

### Get your Supabase keys:
1. In your Supabase project, click **"Settings"** (the gear icon) in the left sidebar
2. Click **"API"**
3. Copy the **"Project URL"** — this is your `NEXT_PUBLIC_SUPABASE_URL`
4. Copy the **"anon public"** key — this is your `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Copy the **"service_role secret"** key — this is your `SUPABASE_SERVICE_ROLE_KEY`

### Run the database setup:
1. In Supabase, click **"SQL Editor"** in the left sidebar
2. Click **"New query"**
3. Open the file `supabase/schema.sql` from this project folder
4. Copy ALL the text and paste it into the SQL editor
5. Click **"Run"**
6. You should see "Success. No rows returned"

### Create the storage bucket for photos:
1. In Supabase, click **"Storage"** in the left sidebar
2. Click **"New bucket"**
3. Name it: `memories`
4. Check **"Public bucket"**
5. Click **"Create bucket"**

---

## Step 2: Generate Push Notification Keys (Free)

1. Open **Terminal** on your Mac (search "Terminal" in Spotlight)
2. Navigate to your project folder by typing:
   ```
   cd /Users/joneses/Documents/Claude/nanas-table
   ```
3. Press Enter, then run:
   ```
   npx web-push generate-vapid-keys
   ```
4. You'll see two keys appear. Copy the **"Public Key"** — this is your `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
5. Copy the **"Private Key"** — this is your `VAPID_PRIVATE_KEY`

---

## Step 3: Configure Your Environment File

1. Open the file `.env.local` in your project folder (it's in `/Users/joneses/Documents/Claude/nanas-table/`)
   - On Mac, you can open it with TextEdit: right-click → Open With → TextEdit
2. Replace each `your_...` placeholder with the real values you copied:

```
NEXT_PUBLIC_SUPABASE_URL=paste_your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=paste_your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=paste_your_service_role_key_here
NEXT_PUBLIC_VAPID_PUBLIC_KEY=paste_your_vapid_public_key_here
VAPID_PRIVATE_KEY=paste_your_vapid_private_key_here
VAPID_EMAIL=mailto:your@email.com
```

3. Save the file

---

## Step 4: Turn Off Email Confirmation (Recommended)

This lets family members sign up and start using the app right away without waiting for a confirmation email.

1. In Supabase, click **"Authentication"** in the left sidebar
2. Click **"Providers"**
3. Click **"Email"**
4. Toggle **off** the option that says **"Confirm email"**
5. Click **"Save"**

---

## Step 5: Deploy to Vercel (Free — Makes the App Available Online)

### First, push your code to GitHub:
1. Go to **github.com** and create a free account if you don't have one
2. Click the **"+"** icon in the top right → **"New repository"**
3. Name it `nanas-table`, leave it Private, click **"Create repository"**
4. Back in Terminal, run these commands one at a time:
   ```
   cd /Users/joneses/Documents/Claude/nanas-table
   git add .
   git commit -m "Nanas Table app"
   ```
5. On the GitHub page you just created, copy the commands shown under **"…or push an existing repository from the command line"** and run them in Terminal

### Then deploy on Vercel:
1. Go to **vercel.com** → Sign up with GitHub
2. Click **"Add New Project"**
3. Click **"Import"** next to your `nanas-table` repository
4. Before clicking Deploy, click **"Environment Variables"**
5. Add each variable from your `.env.local` file one by one (copy the name and value for each line)
6. Click **"Deploy"**
7. Wait about 3 minutes. Your app URL will appear at the top (something like `nanas-table.vercel.app`)

---

## Step 6: Share With Family

1. Share your Vercel URL with all family members (e.g. `nanas-table.vercel.app`)
2. On their phones, they open the URL in their browser (Chrome or Safari)
3. To install as an app:
   - **iPhone**: tap the Share button (box with arrow) → "Add to Home Screen"
   - **Android**: tap the three-dot menu → "Add to Home screen" or "Install app"
4. It will appear as a real app icon on their home screen!

### For Nana's phone specifically:
1. Open Chrome on her phone
2. Go to your app URL
3. Tap the three dots menu → **"Add to Home screen"**
4. Have her sign up and select **"I'm Nana"** during setup — she'll automatically get the large-font simplified view

---

## Step 7: Test It Works

1. Go to your app URL
2. Create an account (use "Create Account" tab)
3. Set up your profile — choose "Family Member"
4. You should see the Dinner Calendar
5. Tap the orange **+** button to schedule a test dinner

---

## Troubleshooting

**"Can't sign in" or stuck after signing up:**
- Make sure you turned off email confirmation in Step 4
- Try the "Sign In" tab with the same email/password you used to sign up

**Photos not uploading:**
- Make sure you created the `memories` storage bucket in Step 1 and set it to Public

**App not showing after deploy:**
- Double-check all environment variables are entered in Vercel (Step 5)
- Make sure there are no spaces before or after the values

**Push notifications not working:**
- Make sure VAPID keys are set correctly in Vercel environment variables
- Notifications only work on HTTPS (your Vercel URL), not on localhost

---

## Replacing the App Icons (Optional)

The current icons are simple orange squares. To use a custom icon:
1. Create two PNG images:
   - `public/icons/icon-192.png` (192×192 pixels)
   - `public/icons/icon-512.png` (512×512 pixels)
2. Replace the files in the `public/icons/` folder
3. Redeploy on Vercel (it redeploys automatically when you push to GitHub)

A good free tool for creating icons: **canva.com** or **realfavicongenerator.net**
