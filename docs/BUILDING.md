# Building Mushaf Khalaf

Install Node.js 26+, then run `npm ci` and `npm run check`. Android needs JDK 17+ and an Android SDK; iOS needs macOS and Xcode.

The current native build uses compile SDK 37, target SDK 36, minimum SDK 24, and NDK 27.1.12297006. Install the matching Android SDK packages and accept their licenses. The Windows build path is exercised locally; source checks also run on Ubuntu in CI. Native iOS is not verified by an Android build or a JavaScript export.

## Local Android builds

On Windows, set `JAVA_HOME` and `ANDROID_HOME`, then run:

```powershell
npm run build:android
# App Bundle instead of APK:
npm run build:android -- -Target Bundle
```

The script generates the native project, verifies source and content, builds a self-contained release, and writes the result and a SHA-256 file to a new timestamped directory under `artifacts`. Use `-OutputDirectory <path>` to choose another directory; existing binaries are never overwritten. APKs include arm64 and x86_64. The bundle uses the native project's default architectures. Build caches are kept under `.local`.

The generated project uses development signing. Configure a secure production upload key or managed signing before submitting a store build. Keep keys, passwords and provisioning credentials outside source control. The local bundle command alone does not configure production signing.

The checked-in image corpora are development references. APK packaging follows the runtime import graph and includes the 604 glyph page files, shared glyph dictionary, interface fonts, and required branding. Original JPEGs, reference WebPs, historical readers, documentation screenshots, tests, and extraction tools are not runtime assets. Preserve them in Git rather than copying them into app imports. The build archives omit original JPEGs; reference WebPs remain available for source verification.

For direct APK updates, keep the package ID and signing certificate unchanged and increment `android.versionCode`. A different certificate prevents normal installation over the existing app. Keep the signing identity available for future updates; generating a new key for each build breaks that continuity. See [Android app signing](https://developer.android.com/studio/publish/app-signing).

## Development sessions

`npm start` starts Metro; stop it with Ctrl+C. `npm run android` generates/builds a development client and expects Metro to remain available. Release configuration blocks `android.permission.INTERNET`, so a Metro-connected client needs an explicit **debug-only** exception in the generated Android debug manifest. Use an INTERNET permission declaration with `tools:node="merge"` in `android/app/src/debug/AndroidManifest.xml`; keep the release manifest blocked. Generated native files are not tracked and prebuild can recreate them. Recheck release permissions with `aapt2 dump badging` after changing native configuration.

For offline acceptance, use the self-contained APK from `npm run build:android` instead. It launches without Metro and without a network connection. Expo Go and development builds do not verify the standalone package’s assets, permissions, or custom native rendering path.

## EAS and iOS

`eas.json` defines an internal APK profile and a production App Bundle/iOS profile. Configure the EAS project and platform credentials in your own developer account before using these profiles. For a local iOS build, run `npm run ios` on macOS with a supported Xcode toolchain.

Both platforms use `org.mushafkhalaf.app`. Keep identifiers stable after publication and increment build numbers for subsequent uploads. Platform configuration is in `app.json`; generated `android` and `ios` directories are excluded from Git.

## Android verification

Install a standalone APK on an emulator. Set `ANDROID_SERIAL` and, if necessary, `ADB_PATH`, then run `npm run test:android`. The automation changes emulator settings while exercising offline startup, navigation, saved pages, persistence, appearance and rotation. Use a disposable emulator; `-- --reset` also clears the app's local data. Screenshots and logs go to a temporary directory, or to the directory specified by `MUSHAF_REVIEW_OUTPUT`.

`python scripts/inspect-apk.py <apk>` checks all 604 packaged glyph-page hashes, rejects the source scan corpus and verifies native-library alignment. Source checks and archive inspection complement native runtime testing; iOS must be built and tested separately on macOS.

The Android harness exercises offline startup, first/last/shared pages, page-only fullscreen, simulated display cutouts when available, normal controls, zoom, both swipe directions, bookmarks/labels, cold-start persistence, search, appearance, rotation, large system text, About, and browser-link intents. It changes emulator connectivity settings and restores font/rotation settings and its cutout fixture in cleanup. Keep it away from personal device data. Physical-device checks and 16 KiB-page runtime checks are separate from emulator journeys and static ELF/ZIP alignment inspection.

The local Android glyph module is automatically linked from `modules/khalaf-glyph-renderer`. It uses the installed Expo Image library, including Expo's precompiled-library build mode. Keep this module's Android source in build archives; only the root generated native projects and module build caches are excluded.
