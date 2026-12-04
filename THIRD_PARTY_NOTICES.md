# Licenses and attribution

## Application code

The root [MIT license](LICENSE) covers original application code, build and extraction tools, tests, and documentation. It does not relicense edition material, typefaces, or third-party dependency code.

## Qur’an edition material

`quran_pages/`, `assets/pages/`, and `assets/edition/` contain original scans, image derivatives, and positioned glyph data from the Khalaf ‘an Hamzah edition. The scans include attribution to Islamweb; their original filenames identify Noor Book as the download source. The matched PDF is identified in [Edition data](docs/EDITION-DATA.md#source-identity) and in `assets/edition/manifest.json`.

These materials retain their existing attribution and redistribution permissions. Inclusion in this repository and the application’s MIT license do not grant a new license to the underlying edition, artwork, or embedded source letterforms. Preserve source attribution, manifests, and checksums when working with them.

## Typefaces

DM Sans, Cormorant Garamond, and Noto Naskh Arabic use the SIL Open Font License 1.1. Full notices are retained in [`assets/fonts/licenses`](assets/fonts/licenses) and displayed under **Settings → Edition & sources → View typeface licenses**. A copy is also stored in [`src/data/fontLicenses.json`](src/data/fontLicenses.json).

The Noto metadata font used during extraction retains its font license. It supplies ordinary ASCII chapter-count punctuation and digits; it does not replace Qur’anic lettering.

## Software dependencies

Expo, React, React Native, and other packages retain their respective licenses. `package-lock.json` records versions; installed packages carry their own license files. The Android glyph module also uses AndroidSVG through the existing Expo Image integration. Preserve applicable upstream notices when redistributing dependency code or building a distribution.
