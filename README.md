# Mushaf Khalaf

An offline Qur'an reader for Khalaf 'an Hamzah, built for Android and iOS with Expo and React Native.

- All 604 scanned pages included, with the original recitation markings.
- Arabic and English surah index; search names, meanings, or chapter numbers.
- Continuous page navigation, pinch/pan, double-tap zoom, accessible zoom controls, and focus mode.
- Automatic reading-place restore and saved pages with personal labels.
- Light, dark, and system appearance; configurable page-turning direction and screen wake behavior.
- No account, advertisements, analytics, backend, or runtime downloads.

## Development

Use Node.js 26+ and npm. Android builds need JDK 17+ and an Android SDK; the current native foundation uses compile SDK 37 and target SDK 36. iOS builds need macOS and Xcode.

```sh
npm ci
npm run check
npm start
```

The Android release blocks internet permission and includes the JavaScript bundle, fonts, and pages. Use a standalone build for offline acceptance; a Metro-connected development session requires a development-only permission change.

## Android preview

Set JAVA_HOME and ANDROID_HOME, then on Windows:

```powershell
npm run build:android
```

The installable preview appears in the ignored artifacts directory. It supports arm64 phones and x86_64 emulators. It uses a development signing key. See [build instructions](docs/BUILDING.md) for App Bundle and iOS builds and production signing.

## Content

The original JPEG scans are retained in quran_pages. The runtime packages one optimized WebP per page, about 151 MiB in total. The content manifest records original and packaged SHA-256 hashes, image dimensions, and scan numbering. Regenerate assets with `node scripts/prepare-content.mjs`; validate them with `npm run content:verify`.

The scans identify Khalaf 'an Hamzah and include attribution to Islamweb (islamweb.net). Their original filenames identify Noor Book as the download source. Automated checks verify page integrity and ordering; they do not certify the text or recitation markings.

Search operates on chapter metadata. The reader does not include verse text search, audio, or translation.

## Structure

- src/screens: index, reader, saved pages, and preferences.
- src/model.ts: validated reading state, search normalization, and ordered persistence writes.
- src/store.tsx: local state, lifecycle persistence, and appearance.
- src/data: chapter index, content manifest, and generated asset references.
- assets/pages: packaged offline pages.
- scripts: content, branding, verification, and Android builds.

[Privacy policy](docs/PRIVACY.md) · [Build instructions](docs/BUILDING.md)
