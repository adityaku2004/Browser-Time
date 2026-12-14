import { useCallback, useEffect, useState } from 'react';

function normalizeHashPath(rawHash: string): string {
  const stripped = rawHash.replace(/^#/, '').trim();
  if (!stripped || stripped === '/') return '/';
  const withoutTrailing =
    stripped.endsWith('/') && stripped.length > 1
      ? stripped.slice(0, -1)
      : stripped;
  return withoutTrailing.startsWith('/') ? withoutTrailing : `/${withoutTrailing}`;
}

export function useHashRoute() {
  const [route, setRoute] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return normalizeHashPath(window.location.hash);
  });

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(normalizeHashPath(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((targetPath: string) => {
    const normalized = normalizeHashPath(targetPath);
    const nextHash = normalized === '/' ? '#/' : `#${normalized}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setRoute(normalized);
  }, []);

  return { route, navigate };
}
