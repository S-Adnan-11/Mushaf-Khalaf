# Edition data

The reader uses positioned glyph outlines extracted from the same Khalaf 'an Hamzah edition as the original pages. It preserves the drawn Qur'an lettering, diacritics and body recitation colours. Surah headings, chapter-count metadata and basmalah use green in place of black. The original printed images remain source references and are not bundled in the app.

This is **glyph data**, not a normal Arabic Unicode transcription. The old PDF's custom font codes cannot safely be treated as Arabic characters. Copying verses, full-text search and speech output need a separately verified semantic text layer. No OCR text is used by this reader.

## Source identity

The glyph source is the 606-page PDF in the Internet Archive item [khotba015414422](https://archive.org/details/khotba015414422), matched against the supplied printed pages. The reading content occupies its first 604 pages. The two appended non-reading pages are excluded.

The source SHA-256 is `332f7c051172158d4ab03e93b09f1d3a9b7d0dd15b37c0aa625cc514357a619d`. The runtime manifest records the download URL, source checksum, glyph dictionary checksum and individual page checksums. A different PDF with the same title is not interchangeable: editions can differ in layout and coloured markings.

## Representation

- `assets/edition/glyphs.json`: reusable outlines and their ink bounds, keyed by font identity and source glyph ID.
- `assets/edition/pages/*.qpg`: UTF-8 JSON with original page/line positions, source groups, placement coordinates, size and RGB colour.
- `assets/edition/manifest.json`: provenance and integrity checks.
- `src/data/glyphPageAssets.ts`: static Metro asset references.

Groups break only at source spaces that do not cross drawn ink. Some source ligatures contain several words; these stay intact and fit to the viewport. The glyph IDs provide drawing identity, not surah/ayah/word semantics. Consecutive body lines flow together when resized; centred source lines remain separate. Wrapping stays within the original page boundaries.

The reader composes justified lines to fill the reading viewport. It chooses a uniform reading scale, partitions intact source groups into new lines and balances vertical spacing. Centred source groups, basmalah and chapter-count metadata stay separate. Al-Fatihah and the first Al-Baqarah page use seven centered reading lines with a tapered ending, assembled from the same source groups without changing their sequence or verse markers. The 604 page boundaries remain unchanged. Other pages' line counts depend on the content and viewport, rather than a fixed 15-line template. Letterforms are never stretched.

Heading roles come from the source's two pairs of title ornaments, independently of alignment flags. The chapter-count font identifies metadata lines, with a source-ligature exception on page 50. The two drawn basmalah forms are recognized by their source glyph IDs. Al-Fatihah's first numbered ayah is its basmalah. Verification checks all 114 headings and 113 basmalah against chapter-start metadata; At-Tawbah has no basmalah. Presentation colours do not modify the packaged source data or its checksums.

Only the current page and its immediate neighbours are mounted, backed by a five-page glyph-data cache. Android prepares each SVG on a background coroutine into an antialiased native image reference; the native surface is reused during gestures. It writes no rendered page files to disk. Page detail refreshes for zoom and pinch with an eight-megapixel and 4,094-pixel dimension budget per surface. iOS uses the platform image decoder. Native iOS rendering needs separate verification.

Qur'anic letterforms come from the embedded source outlines. Unembedded ASCII chapter-count punctuation and digits use the existing SIL-licensed Noto Naskh Arabic font. Chapter-count lines retain their source spacing and fit on one row. They are metadata; the extractor refuses to substitute that font for Quranic letters or recitation marks. Original font software is not included as new application fonts.

## Reproduction

Install the optional extraction dependencies:

```sh
python -m pip install -r scripts/content-requirements.txt
python tests/test_pdf_glyphs.py
```

Download the checksum-matched source PDF. Extract to a new directory outside the checkout:

```sh
python scripts/extract-glyphs.py edition.pdf <output-directory> --source-url <download-url> --metadata-font node_modules/@expo-google-fonts/noto-naskh-arabic/400Regular/NotoNaskhArabic_400Regular.ttf
node scripts/package-glyphs.mjs <output-directory>
npm run check
```

Extraction refuses to overwrite an existing output. Packaging verifies the pinned edition and input hashes, and refuses to replace differing existing assets. Inspect an intended edition change explicitly.

Source checks validate complete page coverage, checksums, glyph references and narrow-screen layout without dropping groups. Extractor tests use a generated fixture font to exercise text matrices, colours, spacing and failure cases. These checks establish structural fidelity; they are not scholarly certification of the riwayah or a verified Unicode transcript.
