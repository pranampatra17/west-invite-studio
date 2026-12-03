# West Invite Studio

A Next.js + Supabase starter application for managing Odisha-inspired digital wedding invitations.

## Included in this first build

- Separate admin sign-in using Supabase Auth
- Admin dashboard with invitation totals and project list
- Create, edit, publish, unpublish (set draft), preview, copy-link and delete invitations
- Public invitation pages at `/invite/<slug>`
- Couple names, wedding date/time, venue, city, family message, story, cover image URL, Google Maps URL and function timeline
- Responsive ivory, maroon and antique-gold visual theme

## 1. Create / configure Supabase

1. Create a Supabase project at https://supabase.com.
2. Open **SQL Editor** in the project.
3. Paste and run `supabase/schema.sql`.
4. Go to **Project Settings → API** and copy the Project URL and anon/public key.
5. Go to **Authentication → Users** and create your own admin user. Keep public sign-ups disabled; only you should create admin accounts.

## 2. Run locally

Install Node.js 20.9 or newer. In this folder:

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local` with your Supabase values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Then run:

```bash
npm run dev
```

Open http://localhost:3000 and choose **Open Admin Dashboard**.

## 3. Deploy to Vercel

1. Create a GitHub repository and upload the contents of this project (the files inside this folder, not the parent folder).
2. In Vercel, choose **Add New → Project** and import the repository.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` under Project → Settings → Environment Variables.
4. Deploy. Vercel will assign a free `*.vercel.app` address.
5. Add that deployed address as `NEXT_PUBLIC_SITE_URL` if needed, then redeploy.

## Important security notes

- Never put the Supabase `service_role` key in a browser environment variable or commit it to GitHub.
- The SQL uses row-level security so signed-in admins can manage their own invitations, while visitors can only read published invitations.
- Keep Supabase Auth public sign-ups disabled. Create admin users manually in the Supabase dashboard.
- Anyone with a published invitation URL can view that invitation. Do not put private client information in public fields.

## Current MVP limitations / next upgrades

This is the working foundation, not the final feature-complete product. The cover photo and music are currently entered as public URLs rather than uploaded through the dashboard. Background music playback, countdown, QR-code generation, guest RSVP, multiple visual templates, image gallery uploads, and custom domain support can be added in the next iteration. The public invitation currently uses the first Odisha-inspired template styling.
