import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { getGlyphPage } from './edition';
import type { GlyphPage } from './layout';

export function useGlyphPage(page: number, enabled = true) {
  const [loaded, setLoaded] = useState<GlyphPage | null>(null);
  const [failedPage, setFailedPage] = useState<number | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    getGlyphPage(page).then(value => {
      if (active) {
        setLoaded(value); setFailedPage(null);
        AccessibilityInfo.announceForAccessibility(`Page ${page}`);
      }
    }).catch(() => { if (active) setFailedPage(page); });
    return () => { active = false; };
  }, [enabled, page]);
  return { data: enabled && loaded?.page === page ? loaded : null, failed: enabled && failedPage === page };
}
