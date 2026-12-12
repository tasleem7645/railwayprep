import { useEffect, useRef, useState } from 'react';
import { FEATURED_HOME_TESTS, loadFullRailwayTests } from '../data/featuredHomeTests';

/**
 * The daily live pick must be computed from the FULL catalog so it is
 * identical for every visitor (the featured home seed would give a
 * different pick). Loads the full catalog lazily: immediately when
 * `eager`, otherwise when the referenced element approaches the viewport
 * (homepage card, so the home page stays light until scrolled to).
 */
export function useLiveCatalog(railwayTests = [], { eager = false } = {}) {
  const [tests, setTests] = useState(railwayTests);
  const ref = useRef(null);

  useEffect(() => {
    if (railwayTests.length > FEATURED_HOME_TESTS.length) setTests(railwayTests);
  }, [railwayTests]);

  useEffect(() => {
    if (tests.length > FEATURED_HOME_TESTS.length) return undefined;
    let cancelled = false;
    const load = () => {
      loadFullRailwayTests()
        .then((full) => {
          if (!cancelled && Array.isArray(full) && full.length) setTests(full);
        })
        .catch(() => {});
    };
    if (eager || typeof IntersectionObserver === 'undefined') {
      load();
      return () => {
        cancelled = true;
      };
    }
    const el = ref.current;
    if (!el) {
      load();
      return () => {
        cancelled = true;
      };
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          load();
        }
      },
      { rootMargin: '400px' }
    );
    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [tests.length, eager]);

  return { tests, catalogReady: tests.length > FEATURED_HOME_TESTS.length, ref };
}
