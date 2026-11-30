# Roadmap & status

## Phase 1 — Foundation ✅ (this delivery)

Works now:
* React + TypeScript + Vite app, black minimalist UI, mobile bottom navigation + drawer,
  desktop sidebar, safe-area aware (notches), no horizontal scroll on phones.
* Arabic (RTL), French, English — auto-detected, switchable on the login screen and in Settings;
  translations are type-checked and tested for completeness.
* Real Supabase email authentication: register (with terms acceptance), login, persistent session,
  forgot password, reset password, sign out. Shows an explicit notice when Supabase is not configured.
* Dashboard sections: Home, Create, Media Library, Calendar, Scheduled, Published, Failed,
  Social Accounts, Support PARTOUT, Settings, Profile. Lists show honest empty states (no fake data).
* Create publication editor: gallery video picker, preview (streamed via object URL, never loaded
  into memory), file name / duration / resolution / size / orientation, title, description,
  caption, hashtag chips (add/remove, Unicode), YouTube tags & privacy, custom thumbnail upload and
  frame thumbnails, vertical mode (FB Reels, IG Reels, TikTok, YT Shorts) vs long-form (YouTube only),
  per-destination overrides and schedule, platform rule warnings, PUBLISH NOW / SCHEDULE with
  validation. Submitting explicitly says nothing was sent (backend not active yet).
* Support PARTOUT page with PayPal URL validation; monetization flags locked off during the free period.
* Profile (display name saved to Supabase), draft privacy policy and terms.
* Supabase SQL: `profiles` + `app_settings` with row-level security.
* Server-side adapter contracts for YouTube, Meta (FB/IG) and TikTok with documented official endpoints.
* PWA manifest, icons, service worker; Capacitor Android project with PARTOUT icon/splash.
* GitHub Actions: Android debug APK (+ signed release when secrets exist), GitHub Pages deploy.

## Personal mode ✅ (added)
* Use without an account ("Use on this phone without an account"), remembered on the device.
* PUBLISH NOW / SCHEDULE save the publication on the phone with one job per destination.
* Publish assistant: per-platform final text (caption + hashtags within each limit), copy buttons,
  share the video straight into the platform app (chunked copy, low memory), open the platform,
  "I published it" confirmation (never assumed), undo, delete.
* Scheduled reminders as Android notifications (work with the app closed); tapping opens the assistant.
  Overdue scheduled jobs become ACTION REQUIRED.
* Home counts, Scheduled / Published lists, Calendar with dots per day, Media list — all from the user's own data.
* Saved hashtag groups; export / delete on-device data.
* Share from the Gallery: Gallery → Share → PARTOUT opens the editor with the video (streamed copy, low memory).
* Editor autosave (texts, hashtags, destinations, schedule) in case Android closes the app while the gallery is open.
* Signed release APK (0.2.0) — every future version must use the same key to install as an update.
* Debug APK built and verified to package (permissions: notifications, exact alarms, boot).

## Phase 2 — Editor completion
Resumable upload with progress, drafts saved to the database, editor polish from real-device feedback.

## Phase 3 — Database, storage, accounts, OAuth
Tables (media, publications, jobs, social_accounts), private storage with signed upload URLs,
storage usage, encrypted refresh tokens, OAuth connect/disconnect/reconnect, GDPR export & deletion.

## Phase 4 — Cloud scheduler
Per-destination jobs, Postgres-backed queue (pg_cron + Edge Functions), retries with backoff,
idempotency (no duplicates), token refresh/expiry handling, notifications.

## Phase 5 — Platform integrations
YouTube → Meta → TikTok, each tested with real accounts, honest ACTION_REQUIRED handling.

## Phase 6 — Donations & admin dashboard
## Phase 7 — Release APK, device testing, security review, public beta
