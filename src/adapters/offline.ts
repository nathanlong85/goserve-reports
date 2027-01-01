// Browser-only (service worker). Covered by the feature test in e2e/offline.spec.ts.
import { useEffect, useState } from 'react';

export function useOfflineReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // The worker stores every file before it becomes active, but the browser can later clear
    // them, so also check that the page itself is still stored.
    void navigator.serviceWorker?.ready.then(async () => {
      const page = await caches.match(`${import.meta.env.BASE_URL}index.html`, { ignoreSearch: true });
      setReady(!!page);
    });
  }, []);
  return ready;
}
