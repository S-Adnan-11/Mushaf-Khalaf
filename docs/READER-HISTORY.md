# Reader history and preserved source assets

`main` contains the current single-view Mushaf reader. Earlier implementations are preserved as complete, fixed source snapshots in the merged Git history. They remain available to forks and full clones without adding retired code or duplicate scans to the APK.

## Earlier readers

| Implementation | Fixed source snapshot | Useful entry point |
| --- | --- | --- |
| Original offline scan reader | [1.0 source](https://github.com/S-Adnan-11/Mushaf-Khalaf/tree/635c65503b264bd27da454617f2bcd76f65343da) | [ReaderScreen](https://github.com/S-Adnan-11/Mushaf-Khalaf/blob/635c65503b264bd27da454617f2bcd76f65343da/src/screens/ReaderScreen.tsx) |
| Adaptive/Large text with original scans | [1.1 source](https://github.com/S-Adnan-11/Mushaf-Khalaf/tree/ee2f4afb7772d7645e26d91b9097f593cc664527) | [AdaptivePage](https://github.com/S-Adnan-11/Mushaf-Khalaf/blob/ee2f4afb7772d7645e26d91b9097f593cc664527/src/reading/AdaptivePage.tsx) and [reflow layout](https://github.com/S-Adnan-11/Mushaf-Khalaf/blob/ee2f4afb7772d7645e26d91b9097f593cc664527/src/reading/layout.ts) |
| Traditional page, Large text, and original scan views | [1.2 source](https://github.com/S-Adnan-11/Mushaf-Khalaf/tree/22e715f4fc40d359c5fb88af932be3a0c41e6d58) | [MushafPage](https://github.com/S-Adnan-11/Mushaf-Khalaf/blob/22e715f4fc40d359c5fb88af932be3a0c41e6d58/src/reading/MushafPage.tsx) |
| Screen-filling Mushaf and Large text; scan-free APK | [1.3 source](https://github.com/S-Adnan-11/Mushaf-Khalaf/tree/e0db5633fb2928de6e498bf87063e197faf0a209) | [Page composition](https://github.com/S-Adnan-11/Mushaf-Khalaf/blob/e0db5633fb2928de6e498bf87063e197faf0a209/src/reading/pageLayout.ts) |
| Current Mushaf reader | [`src/reading`](../src/reading) | [`ReaderScreen`](../src/screens/ReaderScreen.tsx), [`MushafPager`](../src/reading/MushafPager.tsx) |

For example, from a full clone, create a separate checkout of the Large text version:

```sh
git worktree add --detach ../mushaf-large-text ee2f4afb7772d7645e26d91b9097f593cc664527
cd ../mushaf-large-text
npm ci
npm run check
```

Use that snapshot’s own README, dependency lockfile, and build instructions. Historical snapshots describe the app at that point; they are not additional supported modes in the current app. Use separate emulator data or package configurations when comparing installations, and keep signing requirements in mind.

## Retained assets

| Material | Purpose | Current APK |
| --- | --- | --- |
| [`quran_pages`](../quran_pages) | Original JPEGs grouped by surah; shared pages can appear more than once | Excluded |
| [`assets/pages`](../assets/pages) | 604 optimized WebP references derived from originals | Excluded |
| [`src/data/content-manifest.json`](../src/data/content-manifest.json) | Original/reference hashes, numbering, and dimensions | No scan-image imports |
| [`assets/edition`](../assets/edition) | Positioned glyphs and pinned source provenance for all 604 pages | Runtime glyph data included |
| Historical reader source | Reflow, traditional-page, and scan implementations for continuation | Retired implementations excluded |

## Processing path

```mermaid
flowchart LR
  PDF[Checksum-matched source PDF] --> Extract[Extract positioned glyphs]
  Extract --> Edition[Glyph dictionary and 604 page files]
  Edition --> Layout[Viewport layout]
  Layout --> Reader[Native reading surface]
  JPEG[Original JPEG scans] --> WebP[Reference WebPs and hash manifest]
  WebP --> Verify[Source verification]
```

1. Originals remain unchanged. [`prepare-content.mjs`](../scripts/prepare-content.mjs) derives reference WebPs at a maximum width of 1800 pixels and records original and derived hashes.
2. A checksum-matched PDF supplies drawn glyphs. [`extract-glyphs.py`](../scripts/extract-glyphs.py) reads positions, outlines, intact source groups, and colours without OCR.
3. [`package-glyphs.mjs`](../scripts/package-glyphs.mjs) validates the pinned source and packages 604 `.qpg` page files and their shared outline dictionary. It refuses to replace differing existing edition files.
4. The reader composes intact groups for the viewport, preserving their sequence and page boundaries. Green headings/basmalah are applied at presentation time.
5. `npm run content:verify` checks reference and glyph integrity. [`inspect-apk.py`](../scripts/inspect-apk.py) independently verifies runtime glyph pages and rejects the reference scan corpus in the APK.

See [Edition data](EDITION-DATA.md) for the exact PDF, hash, limitations, and extraction commands, and [Third-party notices](../THIRD_PARTY_NOTICES.md) for attribution and permissions.
