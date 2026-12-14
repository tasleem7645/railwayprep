# RailwayPrep Android App

Free Android app distributed directly from https://railwayprep.com/app —
no Google Play Store publishing and no store fees.

## How it works

- Capacitor wraps the live website (`capacitor.config.json` points the app
  at `https://railwayprep.com/?app=android&appv=<version>`), so every
  website update reaches students instantly. A new APK is only needed for
  native changes (icon, splash, permissions, Capacitor upgrades).
- Download page: `public/app/index.html` (served at `/app`) with install
  steps, the unknown-source warning explanation, a QR code, and a PWA
  install option. The site already ships a PWA manifest + install banner
  for iPhone and browser installs.
- The APK binary is stored as base64 chunks in
  `public/downloads/apk-chunks/` because the deployment connector only
  pushes UTF-8 files. `functions/downloads/railwayprep.apk.js` reassembles
  and serves it at `/downloads/railwayprep.apk`.
- Update check: the website remembers the installed app version from the
  `appv` parameter and compares it with `public/app-version.json`
  (`src/utils/appUpdateCheck.js`). A newer version shows an update banner
  inside the app.

## Signing

The release keystore lives outside this repository at
`~/workspace/railwayprep-signing/railwayprep-release.keystore` on the
maintainer machine, with its password in `keystore-password.txt` beside it.
Never commit either file. Every future APK must be signed with this same
keystore or students will have to uninstall before updating.

## Building a new version

1. Bump `versionCode` and `versionName` in `android/app/build.gradle`, and
   the `appv` value in `capacitor.config.json` and `app-www/index.html`.
2. Build a signed release APK (Android Studio, or
   `cd android && ./gradlew assembleRelease` with `RP_KEYSTORE_PATH` and
   `RP_KEYSTORE_PASSWORD` set). Icons/splash can be regenerated with
   `python3 scripts/generate-android-icons.py` (needs Pillow).
3. Split the APK into base64 chunks of 1,000,000 characters under
   `public/downloads/apk-chunks/` and update `count.json`.
4. Update `public/app-version.json` (version, versionCode, sizeBytes).
5. Commit and deploy; students on the old version see the update banner.

## Version 1.0.1 crash fix

Version 1.0.0 crashed on launch ("RailwayPrep keeps stopping"). The manual
build had packed the Kotlin-multiplatform metadata jars of
`androidx.collection` (and missed `viewpager`, `dynamicanimation`, `window`,
`listenablefuture`, and emoji2's `libs/repackaged.jar`), so classes such as
`androidx.collection.LruCache`/`ArrayMap` were absent from the dex and
AppCompat died during activity creation. 1.0.1 adds the `-jvm` variant and
the missing libraries; verify with a dex missing-class check before release
(only the optional `androidx.window.extensions`/`sidecar` OEM interfaces may
remain absent, as in a normal Gradle build). `scripts/build-android-apk-manual.sh`
is the manual build used when Gradle cannot reach Maven.

A ready-made GitHub Actions workflow is kept at
`.github/workflows/build-android-apk.yml` in the maintainer checkout. It
could not be pushed through the GitHub connector (the integration has no
workflows permission), so add it once from the GitHub website
(Actions → New workflow) if automated builds are wanted. For CI signing,
add repository secrets `RP_KEYSTORE_BASE64` (base64 of the keystore) and
`RP_KEYSTORE_PASSWORD`.

- Live Direct-APK Upgrades (v1.0.6+ web layer, active immediately):
  - **AdSense WebView Policy Guard** (`AdBanner.jsx`, `App.jsx`): AdSense scripts and units are strictly suppressed inside `isAndroidApp()` so direct APK builds never trigger AdSense WebView policy violations.
  - **Flagship Theme & Safe Areas**: `/app` (`public/app/index.html`), `#rp-app-update-banner`, boot shell (`index.html`), and `src/utils/theme.js` use Slate-Charcoal (`#181B22`) + Saffron (`#EA580C`) + Dark Mode (`#0B0E14`) + Android 15 bottom gesture safe-area spacing.
  - **True Offline Vault + Exam Wake-Lock**: `src/utils/nativeAppBridge.js` auto-warms offline routes/notes in `public/sw.js` (`SidePanel` 1-tap button + idle cache warm) and keeps screen awake during CBT mock tests (`CBTMockTestModal.jsx`).
  - **Android App Links (`public/.well-known/assetlinks.json`)**: Pre-configured with the verified release keystore SHA-256 (`5D:26:E6:0F:33:36:DA:5D:A4:31:22:D3:E4:D3:60:8E:AD:28:C3:26:D2:F8:64:DC:AA:6E:63:8E:8D:C0:70:85`) so `railwayprep.com` links open natively once an updated APK (`v1.0.7`) is signed & published.

## Ready-to-Build Native v1.0.7 Upgrades
`MainActivity.java`, `AndroidManifest.xml`, `colors.xml`, `styles.xml`, and `capacitor.settings.gradle` now include `setTheme()`, `setKeepScreenOn()`, `haptic()`, `shareText()`, and verified HTTPS App Links. Keep `app-version.json` and `appv` at `1.0.6` until the `v1.0.7` APK is compiled & signed with the release keystore so existing users do not see an update loop.

## Push notifications

Not included yet. Firebase Cloud Messaging needs a Firebase project and
its `google-services.json` in `android/app/`, plus a server sender — that
requires the owner's Google account, so it is a pending owner step. The
app works fully without it.

## Google sign-in in the app (v1.0.2)

Google blocks OAuth inside embedded WebViews, so the app opens the
Supabase Google OAuth page in a Chrome Custom Tab (Capacitor Browser
plugin) and returns through the `com.railwayprep.app://auth-callback`
deep link (Capacitor App plugin, intent-filter in AndroidManifest).
The flow is PKCE: the code verifier stays in the app WebView storage,
and `src/utils/androidAppAuth.js` exchanges the returned code for a
session inside the app. Supabase redirects the browser to
`https://railwayprep.com/?appauth=callback&code=...`; an inline script
in `index.html` forwards that to the deep link. If the appauth redirect
is not on the Supabase redirect allow list, Supabase falls back to the
Site URL with just `?code=...` — the same script detects that (a code
with no PKCE verifier in the browser storage, arriving from Supabase)
and forwards it too, so no dashboard change is required. Normal
browser logins have their verifier in the browser and are untouched.
Email/password login works in the app as before.
