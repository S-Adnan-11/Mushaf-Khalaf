# Mushaf Khalaf

An offline Qur'an reader for Khalaf 'an Hamzah, built for Android and iOS with Expo and React Native.

- Traditional Mushaf pages with crisp lettering, the edition's printed line breaks and original recitation markings.
- Large-text reading with adjustable, reflowable lettering; all 604 original scans remain available for reference.
- Arabic and English surah index; search names, meanings, or chapter numbers.
- Continuous page navigation, adjustable reading size, page pinch/pan and focus mode.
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

The original JPEG scans are retained in quran_pages. Original view packages one optimized WebP per page, about 151 MiB in total. The scan manifest records original and packaged SHA-256 hashes, image dimensions, and scan numbering. Regenerate scans with `node scripts/prepare-content.mjs`; validate both representations with `npm run content:verify`.

Adaptive view uses the edition's positioned glyph outlines and colours. It wraps source groups at larger sizes without OCR or substituting another riwayah. Glyph pages are bundled as separate assets and loaded through a bounded cache. This is a glyph representation, with no verified Arabic Unicode transcription or verse text search. See [the edition data format](docs/EDITION-DATA.md).

The scans identify Khalaf 'an Hamzah and include attribution to Islamweb (islamweb.net). Their original filenames identify Noor Book as the download source. Automated checks verify page integrity and ordering; they do not certify the text or recitation markings.

Search operates on chapter metadata. The reader does not include verse text search, audio, or translation.

## Structure

- src/screens: index, reader, saved pages, and preferences.
- src/model.ts: validated reading state, search normalization, and ordered persistence writes.
- src/store.tsx: local state, lifecycle persistence, and appearance.
- src/reading: glyph rendering, RTL layout, validation and bounded page loading.
- src/data: chapter index, content manifests, and generated asset references.
- assets/pages: packaged offline pages.
- scripts: content, branding, verification, and Android builds.

[Privacy policy](docs/PRIVACY.md) · [Build instructions](docs/BUILDING.md)
