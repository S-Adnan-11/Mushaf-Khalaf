# Mushaf Khalaf

<p><img src="assets/brand/icon.png" width="88" height="88" alt="Mushaf Khalaf — an open book in gold on green"></p>

An offline Qur’an reader for **Khalaf ‘an Hamzah**, with all 604 pages, faithful edition glyphs, and a quiet reading interface. Built with Expo and React Native; standalone Android is verified, while native iOS needs separate testing on macOS.

[![App checks](https://github.com/S-Adnan-11/Mushaf-Khalaf/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/S-Adnan-11/Mushaf-Khalaf/actions/workflows/check.yml)
[![Code license: MIT](https://img.shields.io/badge/code_license-MIT-164C3E)](LICENSE)

**[Build an Android APK](docs/BUILDING.md)** · **[Explore the edition data](docs/EDITION-DATA.md)** · **[Find earlier reader versions](docs/READER-HISTORY.md)**

- Full Mushaf pages composed for the reading screen, with the original Khalaf lettering and recitation markings.
- Centered opening pages, with green surah headings and basmalah.
- Arabic and English surah index; search names, meanings, or chapter numbers.
- Continuous page navigation, page zoom/pan and page-only fullscreen.
- Automatic reading-place restore and saved pages with personal labels.
- Light, dark, and system appearance; configurable page-turning direction and screen wake behavior.
- No account, advertisements, analytics, backend, or runtime downloads.

## Screenshots

Actual Android app captures. The reading paper and recitation colours stay the same in both appearances.

| Page-only fullscreen | Light controls | Dark controls |
| --- | --- | --- |
| <img src="docs/assets/fullscreen-light.png" width="220" alt="Mushaf page three in fullscreen without title or footer bars"> | <img src="docs/assets/reader-light.png" width="220" alt="Light reader controls with one page number between fine rules"> | <img src="docs/assets/reader-dark.png" width="220" alt="Green reader controls in dark appearance"> |

[About app with its centered logo](docs/assets/about-app.png).

## Quick start for contributors

Use Node.js 26+ and npm. Android builds need JDK 17+ and an Android SDK; the current native foundation uses compile SDK 37 and target SDK 36. iOS builds need macOS and Xcode.

```sh
git clone https://github.com/S-Adnan-11/Mushaf-Khalaf.git
cd Mushaf-Khalaf
npm ci
npm run check
```

Success means TypeScript and ESLint pass, app tests pass, and all 604 reference images and glyph pages match their manifests. A full checkout intentionally includes the source image corpus and is substantially larger than the APK.

`npm start` starts Metro for development and prints connection options. Keep that terminal open; **Ctrl+C** stops it. A development client needs a development-only network permission exception. Metro and Expo Go are not offline-release acceptance tests.

The Android release blocks internet permission and includes the JavaScript bundle, fonts, and pages. Use a standalone build for offline acceptance.

## Android preview

Set JAVA_HOME and ANDROID_HOME, then on Windows:

```powershell
npm run build:android
```

The build prints an APK path and SHA-256 checksum under a new `artifacts` directory. Install that APK on Android; no Metro server is needed afterward. Current APK builds support Android 7.0/API 24 or later, with arm64 phones and x86_64 emulators. They use a development signing key. See [build instructions](docs/BUILDING.md) for SDK requirements, App Bundle and iOS builds, and signing.

## Using the reader

Open a surah from the index, search by name, or use **Go to a page**. Swipe to turn pages, pinch or double tap to zoom, and tap once to show or hide controls. Android Back reveals controls before closing fullscreen. The normal header keeps navigation, reading options, and bookmarking together; the footer shows one clear page number between fine rules.

Normal controls use light surfaces in light appearance and green in dark appearance. Fullscreen shows the Mushaf page alone. The paper and recitation markings retain their colours in both themes.

Your reading place, bookmarks, labels, and preferences stay in local AsyncStorage. Android backup is disabled. Uninstalling or clearing app storage removes them; there is no cloud synchronization or export. An update signed with the same certificate preserves storage. See the [privacy policy](docs/PRIVACY.md).

## Technology

| Technology | Role |
| --- | --- |
| Expo SDK 58, React Native 0.88, React 19 | Native app, asset packaging, fonts, and platform integration |
| TypeScript | Reader logic, validated state, metadata, and UI |
| Gesture Handler, Reanimated, Worklets | Page turns, pinch, pan, and UI-thread movement |
| Expo Image and the local Kotlin module | Bounded, antialiased glyph images on Android |
| AsyncStorage | Device-local reading place, bookmarks, labels, and settings |
| Python, pypdf, fontTools | Optional extraction tooling; not app dependencies |

## Content

The original JPEG scans and optimized WebPs are retained as source references and excluded from the application package. The scan manifest records SHA-256 hashes, image dimensions and numbering. Regenerate reference WebPs with `node scripts/prepare-content.mjs`; validate the source and glyph representations with `npm run content:verify`.

The reader uses the edition's positioned glyph outlines without OCR or substituting another riwayah. Body text retains its source colours; headings and basmalah use green. Glyph pages are bundled separately and loaded through a bounded cache. The page reader keeps its immediate neighbours ready and animates the prepared surfaces on the UI thread. This is a glyph representation, with no verified Arabic Unicode transcription or verse text search. See [the edition data format](docs/EDITION-DATA.md).

The scans identify Khalaf 'an Hamzah and include attribution to Islamweb (islamweb.net). Their original filenames identify Noor Book as the download source. Automated checks verify page integrity and ordering; they do not certify the text or recitation markings.

Search operates on chapter metadata. The reader does not include verse text search, audio, or translation.

The supported entry point is the single Mushaf reader at `index.ts` → `src/App.tsx`. Large text, traditional-page, and scan readers remain available as [complete source snapshots](docs/READER-HISTORY.md) in Git history, alongside instructions for running them separately. Retired code and reference images are excluded from the current APK.

Glyph pages do not provide a verified semantic Arabic layer for verse copying or spoken verse text in assistive technology. Automated integrity/layout checks complement qualified review of recitation and markings.

## Structure

- src/screens: index, reader, saved pages, and preferences.
- src/model.ts: validated reading state, search normalization, and ordered persistence writes.
- src/store.tsx: local state, lifecycle persistence, and appearance.
- src/reading: glyph rendering, RTL layout, validation and bounded page loading.
- src/data: chapter index, content manifests, and generated asset references.
- assets/edition: packaged offline glyph outlines, page placements and integrity manifest.
- assets/pages: reference WebPs for source verification, excluded from the runtime import graph.
- modules/khalaf-glyph-renderer: Android background rendering of antialiased reading surfaces.
- scripts: content, branding, verification, and Android builds.

## Development and support

```sh
npm run typecheck
npm run lint
npm test
npm run content:verify
```

`npm run check` runs all four. CI also audits dependencies and runs optional PDF extractor fixtures. Android runtime checks are separate: install the standalone APK on a disposable emulator and run `npm run test:android` with `ANDROID_SERIAL` set. See [Android verification](docs/BUILDING.md#android-verification) and [contribution guidance](CONTRIBUTING.md).

Use [GitHub Issues](https://github.com/S-Adnan-11/Mushaf-Khalaf/issues) for reproducible bugs, content discrepancies, and feature proposals. Include the app version, device/OS, page number when relevant, and reproduction steps. Remove personal bookmark labels and other private information from screenshots.

| Problem | Next step |
| --- | --- |
| Node cannot run the `.ts` test files | Use Node 26+ and reinstall with `npm ci`. |
| `JAVA_HOME` or `ANDROID_HOME` is missing | Set the JDK/SDK paths described in the build guide. |
| APK update reports an incompatible signature | Use the same signing certificate; uninstalling clears local data. |
| A Metro-connected app cannot connect | See the development-client permission notes in the build guide. |
| A content checksum fails | Inspect the changed asset; restore the pinned edition rather than changing the expected hash to hide the failure. |

## License and attribution

Original application code and documentation use the [MIT license](LICENSE). **Edition images, extracted edition data, fonts, and third-party packages retain their separate terms and notices.** MIT does not relicense those materials. See [third-party notices](THIRD_PARTY_NOTICES.md) before redistributing assets.

DM Sans, Cormorant Garamond, and Noto Naskh Arabic are distributed under their included SIL Open Font License notices.

[Privacy policy](docs/PRIVACY.md) · [Build instructions](docs/BUILDING.md) · [Reader history](docs/READER-HISTORY.md)
