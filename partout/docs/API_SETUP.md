# Social platform developer setup

You do **not** need these yet. Each integration is configured independently in phases 3–5;
PARTOUT works with any subset of them. All client secrets go into Supabase Edge Function
secrets — never into the app or the repository. OAuth only: PARTOUT never asks for or stores
social media passwords.

## YouTube (Google Cloud) — free

1. <https://console.cloud.google.com> → new project → enable **YouTube Data API v3**.
2. OAuth consent screen: External; scope `https://www.googleapis.com/auth/youtube.upload`
   (plus `youtube.readonly` for channel info). Add a privacy policy URL and test users.
3. Credentials → OAuth client ID (Web application) with the redirect URI given in phase 3.
4. Limits to know:
   * Default quota 10,000 units/day; one upload costs a large share of it. Quota increases are
     requested through Google's form.
   * Until the project passes the **YouTube API Services audit**, videos uploaded through the API
     are locked to private. PARTOUT will report this honestly.
   * Sensitive scopes require Google **OAuth app verification** before public launch.
   * Shorts are classified by YouTube (vertical/square, ≤ 3 minutes) — there is no separate Shorts API.

## Meta (Facebook Pages + Instagram Professional) — free

1. <https://developers.facebook.com> → create an app (type *Business*).
2. Add **Facebook Login** and the Instagram Graph API products.
3. Permissions (each needs **App Review** + Business Verification for public use):
   `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`,
   `instagram_content_publish`, `business_management`.
4. Users need a Facebook Page; Instagram must be a Professional (Business/Creator) account
   linked to that Page.
5. Reels limits (verify at implementation time): Instagram Reels 3 s–15 min; Facebook Reels 3–90 s.

## TikTok — free

1. <https://developers.tiktok.com> → create an app, add **Login Kit** and **Content Posting API**.
2. Scopes: `user.info.basic`, `video.upload`, `video.publish`.
3. **Direct Post to public requires TikTok's audit.** Before approval, posts made through the API
   are restricted to private (`SELF_ONLY`) visibility. PARTOUT keeps `TIKTOK_DIRECT_POST_APPROVED=false`
   and offers only the permitted fallback: private post, or upload to the user's TikTok inbox to
   finish in the TikTok app (shown as **ACTION REQUIRED**).
4. `PULL_FROM_URL` requires verifying the storage domain in the TikTok developer portal; otherwise
   `FILE_UPLOAD` is used.
5. TikTok's UX rules require showing creator info (nickname, privacy options, max duration,
   interaction settings) before posting — PARTOUT will display them.

## PayPal donations

Create a PayPal **Donate button** or a PayPal.me link from your PayPal account, then set
`VITE_PAYPAL_DONATION_URL`. Only `https://paypal.me/...` or `https://www.paypal.com/...` URLs are accepted.
