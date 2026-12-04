"""Independently inspect offline assets and 16 KiB native-library alignment."""
import hashlib
import json
from pathlib import Path
import struct
import sys
import zipfile

apk = Path(sys.argv[1])
libraries = []
manifest = json.loads((Path(__file__).resolve().parents[1] / 'src/data/content-manifest.json').read_text(encoding='utf-8'))
expected_pages = {page['sha256']: page['page'] for page in manifest['pages']}
edition_root = Path(__file__).resolve().parents[1] / 'assets/edition'
edition = json.loads((edition_root / 'manifest.json').read_text(encoding='utf-8'))
expected_glyph_pages = {page['sha256']: page['page'] for page in edition['pages']}
with apk.open('rb') as raw, zipfile.ZipFile(apk) as archive:
    entries = archive.infolist()
    pages = [expected_pages[digest] for entry in entries if entry.filename.endswith('.webp')
             if (digest := hashlib.sha256(archive.read(entry)).hexdigest()) in expected_pages]
    assert not pages, f'Source reference scans must not be packaged: {len(pages)}'
    assert not any(entry.filename.endswith('.jpg') for entry in entries), 'Duplicate original JPEGs bundled'
    glyph_pages = [expected_glyph_pages[digest] for entry in entries if entry.filename.endswith('.qpg')
                   if (digest := hashlib.sha256(archive.read(entry)).hexdigest()) in expected_glyph_pages]
    assert sorted(glyph_pages) == list(range(1, 605)), 'Offline glyph pages are incomplete or duplicated'
    assert archive.getinfo('assets/index.android.bundle').file_size > 100_000, 'Missing standalone JS bundle'
    assert any(b'KhalafGlyphRenderer' in archive.read(entry) for entry in entries if entry.filename.endswith('.dex')), 'Missing native glyph renderer'
    assert sum(entry.filename.endswith('.ttf') for entry in entries) == 5, 'Expected five bundled interface fonts'
    for entry in entries:
        if not entry.filename.endswith('.so'):
            continue
        data = archive.read(entry)
        assert data[:4] == b'\x7fELF', entry.filename
        endian = '<' if data[5] == 1 else '>'
        is_64 = data[4] == 2
        phoff = struct.unpack_from(endian + ('Q' if is_64 else 'I'), data, 32 if is_64 else 28)[0]
        size, count = struct.unpack_from(endian + 'HH', data, 54 if is_64 else 42)
        alignments = []
        for i in range(count):
            offset = phoff + i * size
            if struct.unpack_from(endian + 'I', data, offset)[0] == 1:
                alignment = struct.unpack_from(endian + ('Q' if is_64 else 'I'), data, offset + (48 if is_64 else 28))[0]
                alignments.append(alignment)
                assert alignment >= 16384, f'{entry.filename}: ELF alignment {alignment}'
        raw.seek(entry.header_offset + 26)
        name_len, extra_len = struct.unpack('<HH', raw.read(4))
        data_offset = entry.header_offset + 30 + name_len + extra_len
        if entry.compress_type == zipfile.ZIP_STORED:
            assert data_offset % 16384 == 0, f'{entry.filename}: APK offset {data_offset} is not 16 KiB aligned'
        libraries.append({'file': entry.filename, 'elfAlignments': alignments, 'zipOffset': data_offset})
report = {'apk': apk.name, 'bytes': apk.stat().st_size, 'sha256': hashlib.file_digest(apk.open('rb'), 'sha256').hexdigest(), 'pages': len(pages), 'glyphPages': len(glyph_pages), 'nativeLibraries': libraries}
print(json.dumps(report, indent=2))
