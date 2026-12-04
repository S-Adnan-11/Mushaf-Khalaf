# Contributing

Start with the [README](README.md), [build guide](docs/BUILDING.md), and [edition guide](docs/EDITION-DATA.md). The supported entry point is `index.ts` → `src/App.tsx`. Earlier implementations are indexed in [Reader history](docs/READER-HISTORY.md).

## Scope and setup

Search [existing issues](https://github.com/S-Adnan-11/Mushaf-Khalaf/issues) and [PRs](https://github.com/S-Adnan-11/Mushaf-Khalaf/pulls) first. For a substantial feature or independently actionable bug, open or reuse an issue describing current behavior, the expected result, reproduction steps, and relevant page/device information. Small fixes can be explained directly in a PR.

Keep changes focused. Preserve local reading data, offline operation, edition page correspondence, and established navigation. Use existing tools and locked dependencies. Routine cleanup should not add services, analytics, advertising, or another edition.

```sh
npm ci
npm run check
```

Node 26+ is required. This checks TypeScript, ESLint, app tests, reference-image and glyph integrity, and phone/tablet layout bounds. Keep the npm lockfile.

For extraction changes, install the optional Python requirements and run the fixture tests:

```sh
python -m pip install -r scripts/content-requirements.txt
python tests/test_pdf_glyphs.py
```

For reader, gesture, platform, or persistence changes, build a standalone Android APK and follow [Android verification](docs/BUILDING.md#android-verification) on a disposable emulator. Exercise fullscreen, normal controls, both appearances, first/last/shared pages, page input, zoom, swipes, rotation, large system text, and saved-data upgrades as relevant. Capture the actual new build. Native iOS testing requires macOS and must be reported separately.

## Content changes

- Preserve original scans, source hashes, glyph groups, recitation colours, and page boundaries.
- Do not replace Qur’anic content with unchecked OCR, generated text, another riwayah, or inferred character mappings.
- Record provenance and transformations for intentional data updates. Compare small marks, diacritics, headings, and shared pages as well as running structural checks.
- Checksums establish identity, not recitation correctness. Seek qualified review for content discrepancies.
- Do not change expected hashes simply to hide a failing content check.

Regeneration tools write generated reference/data files. Read their documented inputs and refusal/overwrite behavior first; do not use regeneration as a formatting operation.

## Pull requests

Describe the concrete problem, resulting behavior, and relevant validation. Distinguish local checks, emulator results, physical-device results, and checks not run. Include useful screenshots for visible changes and avoid unrelated formatting.

For version changes, keep `package.json`, the root entries in `package-lock.json`, and `app.json` consistent, including Android version code and iOS build number. Existing Android installs require the same signing certificate. Do not commit keys or replace an update identity casually.

Exclude generated native projects, APKs/AABs, dependency caches, local configuration, secrets, and personal reading data. Preserve required asset/dependency notices. Application code and documentation use MIT; edition material and fonts retain the separate terms in [Third-party notices](THIRD_PARTY_NOTICES.md).
