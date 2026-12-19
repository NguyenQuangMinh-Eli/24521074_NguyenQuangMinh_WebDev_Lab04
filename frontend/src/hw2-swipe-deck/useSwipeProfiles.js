import { useEffect, useState } from 'react';
import { DEFAULT_PROFILES } from './profilesData.js';

export function useSwipeProfiles(initialProfiles) {
  const [profiles, setProfiles] = useState(initialProfiles ?? DEFAULT_PROFILES);
  const [loading, setLoading] = useState(!initialProfiles);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialProfiles) return undefined;

    const controller = new AbortController();

    async function loadProfiles() {
      try {
        const res = await fetch('/api/profiles', { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        if (!controller.signal.aborted && Array.isArray(data) && data.length > 0) {
          setProfiles(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
          setProfiles(DEFAULT_PROFILES);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProfiles();
    return () => controller.abort();
  }, [initialProfiles]);

  return { profiles, loading, error };
}
