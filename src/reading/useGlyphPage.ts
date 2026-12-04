import { useEffect, useState } from 'react';
import { getGlyphPage } from './edition';
import type { GlyphPage } from './layout';

export function useGlyphPage(page: number, enabled = true, attempt = 0) {
  const [loaded, setLoaded] = useState<GlyphPage | null>(null);
  const [failedRequest, setFailedRequest] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    getGlyphPage(page).then(value => {
      if (active) {
        setLoaded(value); setFailedRequest(null);
      }
    }).catch(() => { if (active) setFailedRequest(`${page}:${attempt}`); });
    return () => { active = false; };
  }, [attempt, enabled, page]);
  return { data: enabled && loaded?.page === page ? loaded : null, failed: enabled && failedRequest === `${page}:${attempt}` };
}
