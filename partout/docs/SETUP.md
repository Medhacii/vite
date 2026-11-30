# Supabase setup (accounts & database)

Supabase hosts authentication, the Postgres database, private storage and server functions.
The **Free plan** is enough for development and needs no credit card. Do not upgrade without a
deliberate decision.

## 1. Create the project

1. Sign up at <https://supabase.com> and create a new project (choose a region close to your users,
   e.g. EU for GDPR). Save the database password in a password manager.
2. Project Settings → **API**: copy the *Project URL* and the *anon public* key.
3. In `partout/.env`:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
   Never use the `service_role` key in the app.

## 2. Create the tables

SQL Editor → New query → paste `supabase/migrations/20261130000000_phase1_profiles.sql` → **Run**.
This creates `profiles` (one row per user, row-level security: users see only their own row) and
`app_settings` (feature flags, maintenance mode, donation link; writable by admins only).

## 3. Authentication settings

Authentication → **URL Configuration**:

* *Site URL*: the address where the web app is hosted (e.g. your GitHub Pages URL). For local
  testing: `http://localhost:5173`.
* *Redirect URLs*: add the same URLs (and `http://localhost:5173/**`). Put the hosted URL in
  `VITE_PUBLIC_SITE_URL` so email links from the Android app open the web app.

Authentication → **Providers → Email**: keep *Confirm email* enabled.

Note: the free plan's built-in email sender is rate-limited (a few emails per hour). Before the
public beta, configure a custom SMTP provider (Authentication → Emails → SMTP).

## 4. Make yourself administrator (later, phase 6)

```sql
update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'YOUR_EMAIL');
```

## 5. For GitHub Actions builds

Repository → Settings → Secrets and variables → Actions → **Variables** tab → add
`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_PUBLIC_SITE_URL` (and later
`VITE_PAYPAL_DONATION_URL`, `VITE_PUBLIC_LAUNCH_DATE`). These are public values, so *Variables*
(not Secrets) is correct.
