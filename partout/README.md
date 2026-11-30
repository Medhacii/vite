# PARTOUT

**CREATE ONCE. PUBLISH EVERYWHERE.**

PARTOUT is an Android-first app to prepare a video once and publish it to Facebook Reels,
Instagram Reels, TikTok and YouTube (Shorts or long-form) — now or on a schedule — through the
official platform APIs. Free for everyone for 24 months after the official public launch:
no ads, no subscription, no credit card.

| | |
|---|---|
| App | React 19 + TypeScript + Vite (no UI framework, ~150 KB gzipped) |
| Android | Capacitor 8 — APK built in the cloud by GitHub Actions |
| Web | Installable PWA (same build) |
| Backend | Supabase (hosted auth, Postgres with row-level security, storage, Edge Functions) |
| Languages | العربية (RTL) · Français · English |

Nothing heavy runs on your computer: no Docker, no local database, no Android Studio, no video
transcoding. Builds, scheduling and publishing all happen in the cloud.

## Current status — Phase 1 + personal mode

Usable today with no account and no cost: prepare once, get reminded, share the video and the right
text into each app. See [docs/FREE_PERSONAL_USE.md](docs/FREE_PERSONAL_USE.md).

See [docs/ROADMAP.md](docs/ROADMAP.md) for exactly what works and what is next.

## Quick start (any computer, even an old one)

Requires Node.js 20.19+ or 22.12+.

```bash
cd partout
npm install          # ~25 small packages
npm run dev          # http://localhost:5173
npm test             # unit tests
npm run build        # production build in dist/
```

Without Supabase settings the app shows a clear "Server not connected yet" notice and offers a
**preview mode** to explore the interface. Preview mode never saves or publishes anything.

### Open the preview on an Android phone

* **Same Wi-Fi:** run `npm run dev:phone`, then open the `Network:` address it prints
  (e.g. `http://192.168.1.20:5173`) in Chrome on the phone.
* **Anywhere (GitHub Pages):** see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — one-time switch in the
  repository settings, then every push publishes the PWA. In Chrome → ⋮ → *Install app*.
* **Real Android app (APK):** every push builds a debug APK in GitHub Actions — see
  [docs/ANDROID.md](docs/ANDROID.md).

## Configuration

Copy `.env.example` to `.env` and fill in the values when you reach each step. Only `VITE_*`
values reach the app, and they are public by design (the Supabase anon key is protected by RLS).
Server secrets (OAuth client secrets, service-role key, token encryption key) live **only** in
Supabase Edge Function secrets. Never commit `.env`, keystores or passwords.

| Variable | When needed |
|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Registration / login — [docs/SETUP.md](docs/SETUP.md) |
| `VITE_PUBLIC_SITE_URL` | Email links (confirmation, password reset) |
| `VITE_PAYPAL_DONATION_URL` | Support PARTOUT button (must be an https PayPal URL) |
| `VITE_PUBLIC_LAUNCH_DATE` | Start of the 24-month free period |
| `VITE_ADS_ENABLED`, `VITE_SUBSCRIPTIONS_ENABLED`, `VITE_PREMIUM_ENABLED` | Future; forced **off** during the free period |

## Project layout

```
partout/
  src/
    pages/            screens (auth, home, create, calendar, accounts, support, settings, profile…)
    components/       app shell, navigation, small UI pieces
    i18n/             en / fr / ar dictionaries (type-checked for completeness)
    integrations/     destination rules, statuses, shared types
    lib/              supabase client, hash router, video metadata, hashtags, formatting
    config/           public env + monetization flags (free-period lock)
  supabase/
    migrations/       SQL (profiles, app settings, RLS)
    functions/_shared/adapters/   server-side publishing adapters (contracts; phase 5)
  android/            Capacitor Android project
  docs/               setup, Android, deployment, API setup, roadmap
```

## Documentation

* [docs/SETUP.md](docs/SETUP.md) — Supabase project (free tier) for accounts
* [docs/ANDROID.md](docs/ANDROID.md) — cloud APK builds, installing, release signing
* [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — PWA on GitHub Pages
* [docs/API_SETUP.md](docs/API_SETUP.md) — Google/YouTube, Meta, TikTok developer apps (phase 3–5)
* [docs/FREE_PERSONAL_USE.md](docs/FREE_PERSONAL_USE.md) — zero-cost plan: personal use, then sharing
* [docs/ROADMAP.md](docs/ROADMAP.md) — phases and status
