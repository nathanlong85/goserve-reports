// Browser-only (install prompt). The installed flag is covered by e2e/trial.spec.ts;
// the real install prompt is checked by hand on the Chromebook.
import { useEffect, useState } from 'react';

type InstallPrompt = Event & { prompt(): Promise<void> };

export function useInstall(): { installed: boolean; onInstall?: () => void } {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(() => !!window.matchMedia?.('(display-mode: standalone)').matches);

  useEffect(() => {
    const offered = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const done = () => {
      setInstalled(true);
      setPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', offered);
    window.addEventListener('appinstalled', done);
    return () => {
      window.removeEventListener('beforeinstallprompt', offered);
      window.removeEventListener('appinstalled', done);
    };
  }, []);

  return {
    installed,
    onInstall: prompt
      ? () => {
          void prompt.prompt();
          setPrompt(null);
        }
      : undefined,
  };
}
