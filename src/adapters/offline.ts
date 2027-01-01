// Browser-only (service worker). Covered by the feature test in e2e/offline.spec.ts.
import { useEffect, useState } from 'react';

export function useOfflineReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // An active worker has already stored every file of the app.
    void navigator.serviceWorker?.ready.then(() => setReady(true));
  }, []);
  return ready;
}
