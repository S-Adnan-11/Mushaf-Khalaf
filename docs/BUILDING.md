# Building Mushaf Khalaf

Install Node.js 26+, then run `npm ci` and `npm run check`. Android needs JDK 17+ and an Android SDK; iOS needs macOS and Xcode.

## Local Android builds

On Windows, set `JAVA_HOME` and `ANDROID_HOME`, then run:

```powershell
npm run build:android
# App Bundle instead of APK:
npm run build:android -- -Target Bundle
```

The script generates the native project, verifies source and content, builds a self-contained release, and writes the result and a SHA-256 file to a new timestamped directory under `artifacts`. Use `-OutputDirectory <path>` to choose another directory; existing binaries are never overwritten. APKs include arm64 and x86_64. The bundle uses the native project's default architectures. Build caches are kept under `.local`.

The generated project uses development signing. Configure a secure production upload key or managed signing before submitting a store build. Keep keys, passwords and provisioning credentials outside source control. The local bundle command alone does not configure production signing.

For direct APK updates, keep the package ID and signing certificate unchanged and increment `android.versionCode`. A different certificate prevents normal installation over the existing app. Keep the signing identity available for future updates; generating a new key for each build breaks that continuity. See [Android app signing](https://developer.android.com/studio/publish/app-signing).

## EAS and iOS

`eas.json` defines an internal APK profile and a production App Bundle/iOS profile. Configure the EAS project and platform credentials in your own developer account before using these profiles. For a local iOS build, run `npm run ios` on macOS with a supported Xcode toolchain.

Both platforms use `org.mushafkhalaf.app`. Keep identifiers stable after publication and increment build numbers for subsequent uploads. Platform configuration is in `app.json`; generated `android` and `ios` directories are excluded from Git.

## Android verification

Install a standalone APK on an emulator. Set `ANDROID_SERIAL` and, if necessary, `ADB_PATH`, then run `npm run test:android`. The automation changes emulator settings while exercising offline startup, navigation, saved pages, persistence, appearance and rotation. Use a disposable emulator; `-- --reset` also clears the app's local data. Screenshots and logs go to a temporary directory, or to the directory specified by `MUSHAF_REVIEW_OUTPUT`.

`python scripts/inspect-apk.py <apk>` checks all 604 packaged glyph-page hashes, rejects the source scan corpus and verifies native-library alignment. Source checks and archive inspection complement native runtime testing; iOS must be built and tested separately on macOS.

The local Android glyph module is automatically linked from `modules/khalaf-glyph-renderer`. It uses the installed Expo Image library, including Expo's precompiled-library build mode. Keep this module's Android source in build archives; only the root generated native projects and module build caches are excluded.
