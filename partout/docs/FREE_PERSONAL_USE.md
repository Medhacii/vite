# Zero-cost plan: personal use first, sharing later

Goal: PARTOUT costs **0 MAD**. Every piece below has a free tier that is enough for one person
and for a first group of friends.

| Piece | Free? | Notes |
|---|---|---|
| PARTOUT app (APK) | ✅ | Installed directly on the phone (no Google Play needed; Play costs a one-time fee, so skip it). |
| Personal mode | ✅ | Works today with no account and no server: data stays on the phone. |
| GitHub + Actions | ✅ | Free; public repositories have unlimited Actions minutes, private ones 2,000 min/month. |
| Supabase | ✅ | Free plan, no card. Free projects pause after ~1 week without activity (just resume them). |
| YouTube Data API | ✅ | Free quota (10,000 units/day). |
| Meta (Facebook/Instagram) API | ✅ | Free. |
| TikTok Content Posting API | ✅ | Free. |
| PayPal donate link | ✅ | Free to create; PayPal only takes a fee on received donations. |

## Stage 1 — Personal mode (available now)

PARTOUT prepares the post once (texts, hashtags, per-platform versions, schedule), reminds you with
a notification at the scheduled time, copies the right text and hands the video to the TikTok,
Instagram, Facebook or YouTube app through Android's share sheet. You tap *Publish* in that app and
mark it as published in PARTOUT. No API approval is needed, nothing can be blocked, nothing is
claimed as published unless you confirm it.

## Stage 2 — Automatic publishing for yourself

Developer apps in *development/testing* mode can be used by their own developer **without** the
public reviews:

* **Meta:** an app in development mode can publish to Pages/Instagram accounts of users who have a
  role on the app (you). No App Review needed for yourself.
* **YouTube:** works for your own channel, but until Google's audit, uploads stay **private** (you
  make them public in YouTube Studio with one tap). In OAuth "Testing" status, Google expires the
  login after 7 days, so you reconnect once a week (free).
* **TikTok:** before audit, API posts are **private (SELF_ONLY)**; the inbox upload lets you finish
  publicly in the TikTok app.

## Stage 3 — Sharing with other people

Requires the public reviews (all free, but they take time and need a privacy policy and a demo
video): Meta App Review + Business Verification, Google OAuth verification + YouTube API audit,
TikTok Content Posting audit. Until each one is approved, PARTOUT keeps that platform in the honest
fallback shown above.
