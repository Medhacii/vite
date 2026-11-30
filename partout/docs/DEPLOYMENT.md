# Web / PWA deployment (GitHub Pages — free)

1. Repository → Settings → **Pages** → Build and deployment → Source: **GitHub Actions**.
2. Settings → Secrets and variables → Actions → Variables → add `PARTOUT_PAGES_ENABLED` = `true`
   (plus the `VITE_*` variables from [SETUP.md](SETUP.md)).
3. Run Actions → *PARTOUT web preview (GitHub Pages)* → *Run workflow* (later pushes deploy automatically).
4. The URL appears in the run summary, e.g. `https://<user>.github.io/<repo>/`. Open it on the phone;
   Chrome → ⋮ → *Install app* installs the PWA.

Put that URL in Supabase *Site URL / Redirect URLs* and in `VITE_PUBLIC_SITE_URL`.

Note: GitHub Pages sites are public. Any static host works (the build uses relative paths and hash routing).
