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

A ready-made GitHub Actions workflow is kept at
`.github/workflows/build-android-apk.yml` in the maintainer checkout. It
could not be pushed through the GitHub connector (the integration has no
workflows permission), so add it once from the GitHub website
(Actions → New workflow) if automated builds are wanted. For CI signing,
add repository secrets `RP_KEYSTORE_BASE64` (base64 of the keystore) and
`RP_KEYSTORE_PASSWORD`.

## Push notifications

Not included yet. Firebase Cloud Messaging needs a Firebase project and
its `google-services.json` in `android/app/`, plus a server sender — that
requires the owner's Google account, so it is a pending owner step. The
app works fully without it.
