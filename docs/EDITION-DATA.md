# Edition data

Mushaf and Large text use positioned glyph outlines extracted from the same Khalaf 'an Hamzah edition as the original pages. Both preserve the drawn Qur'an lettering, diacritics and per-glyph colours. Scans retains the original printed images.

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

Mushaf view preserves every source line and the horizontal positioning of its glyph groups. It uses a uniform page scale, balanced additional leading on full pages, and centred text blocks on sparse opening pages. Letterforms are never stretched. This edition has variable printed line counts; the renderer does not impose a different 15-line layout. Frame and folio are interface decoration, separate from the source lettering.

Android SVG page detail refreshes for zoom and pinch, with an eight-megapixel and 4,094-pixel dimension budget. This keeps the cached glyph surface sharper when enlarged without allocating an unbounded page bitmap.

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
