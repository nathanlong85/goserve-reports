import { useState } from 'react';
import { browserFolders } from '../adapters/folders.ts';
import { useInstall } from '../adapters/install.ts';
import { TrialPage } from './TrialPage.tsx';

const now = () => new Date();

export function App() {
  const [folders] = useState(browserFolders);
  const { installed, onInstall } = useInstall();
  return (
    <main>
      <h1>GoServe Reports</h1>
      <TrialPage
        folders={folders}
        status={{ installed, offlineReady: false, version: 'dev' }}
        now={now}
        onInstall={onInstall}
      />
    </main>
  );
}
