# Android app

The Android app is the same web app packaged with Capacitor (`android/`). It is built in the
cloud by `.github/workflows/partout-android.yml`, so your computer never needs Android Studio,
the Android SDK or Gradle.

## Get a debug APK (for testing on your phone)

1. Push to GitHub (any branch). The workflow **PARTOUT Android APK** runs automatically
   (or run it manually: Actions → PARTOUT Android APK → *Run workflow*).
2. Open the finished run → **Artifacts** → download `partout-debug-apk` (a .zip containing the APK).
3. Copy/download the APK to the phone and open it. Android asks to allow installing from this
   source (Chrome or Files) — allow it once.

If GitHub Actions is disabled on your repository: Settings → Actions → General → *Allow all actions*.

Debug APKs are for testing only (debug-signed, not for distribution).

## Signed release APK (only when you are ready)

Generate a keystore **once** and keep it safe — losing it means you can never update the app.
This can be done on any computer with Java (`keytool`), or ask for help to do it safely:

```bash
keytool -genkeypair -v -keystore partout-release.jks -alias partout \
  -keyalg RSA -keysize 4096 -validity 10000
base64 -w0 partout-release.jks > partout-release.jks.b64
```

Add these **Secrets** (Settings → Secrets and variables → Actions → Secrets):

| Secret | Value |
|---|---|
| `PARTOUT_KEYSTORE_BASE64` | contents of `partout-release.jks.b64` |
| `PARTOUT_KEYSTORE_PASSWORD` | keystore password |
| `PARTOUT_KEY_ALIAS` | `partout` |
| `PARTOUT_KEY_PASSWORD` | key password |

The next run also produces `partout-release-apk`. The keystore is never committed (`.gitignore`
blocks `*.jks`/`*.keystore`) and is deleted from the build machine after use.

For Google Play later you will need an AAB (`bundleRelease`) and a Play Console account (one-time fee —
not required now).

## Version numbers

Locally signed builds use versionCode 200+; GitHub release builds use 1000 + run number, so a
GitHub build always installs as an update over a local one (same key required).

## Optional: local build

Only if you have a powerful machine: `npm run cap:sync` then `npm run cap:open` (Android Studio).
