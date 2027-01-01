import { useEffect, useState } from 'react';
import type { FolderAccess, Permission, SavedFolder } from '../domain/folder.ts';
import { explainFolderError } from '../domain/folderErrors.ts';
import { trialFile } from '../domain/trialFile.ts';

const NOT_REMEMBERED = 'This folder will work now, but the app cannot remember it for next time.';

interface Props {
  folders: FolderAccess;
  status: { installed: boolean; offlineReady: boolean; version: string };
  now: () => Date;
  /** Present only when the browser offers installing. */
  onInstall?: () => void;
}

interface Connection {
  folder: SavedFolder;
  permission: Permission;
}

const connect = async (folder: SavedFolder): Promise<Connection> => ({
  folder,
  permission: await folder.permission(),
});

const yesNo = (value: boolean) => (value ? 'yes' : 'no');

export function TrialPage({ folders, status, now, onInstall }: Props) {
  const [connection, setConnection] = useState<Connection | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void folders.remembered().then(async (folder) => {
      if (folder) setConnection(await connect(folder));
    });
  }, [folders]);

  /** Runs one folder action with the buttons disabled, and explains any failure. */
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage('');
    try {
      await action();
    } catch (error) {
      setMessage(explainFolderError(error));
    } finally {
      setBusy(false);
    }
  };

  const choose = () =>
    run(async () => {
      const picked = await folders.pick();
      if (!picked) return;
      setConnection(await connect(picked.folder));
      if (!picked.remembered) setMessage(NOT_REMEMBERED);
    });

  const reconnect = (folder: SavedFolder) =>
    run(async () => {
      const permission = await folder.askPermission();
      setConnection({ folder, permission });
      if (permission !== 'granted') throw Object.assign(new Error(), { name: 'NotAllowedError' });
    });

  const save = (folder: SavedFolder) =>
    run(async () => {
      const file = trialFile(now());
      try {
        await folder.writeText(file.name, file.text);
        if ((await folder.readText(file.name)) !== file.text) {
          throw Object.assign(new Error(), { name: 'ReadBackMismatch' });
        }
      } catch (error) {
        // Permission can lapse while the page is open, so show Reconnect again if it has.
        setConnection(await connect(folder));
        throw error;
      }
      setMessage(`Saved ${file.name} to ${folder.name}. The app read it back and it matches.`);
    });

  return (
    <>
      <p>This is a trial page. It checks that your computer can keep reports in a folder you choose.</p>

      {folders.supported ? (
        <>
          {connection && <p>Folder: {connection.folder.name}</p>}
          <div className="buttons">
            <button type="button" disabled={busy} onClick={() => void choose()}>
              {connection ? 'Choose a different folder' : 'Choose folder'}
            </button>
            {connection && connection.permission !== 'granted' && (
              <button type="button" disabled={busy} onClick={() => void reconnect(connection.folder)}>
                Reconnect folder
              </button>
            )}
            {connection?.permission === 'granted' && (
              <button type="button" disabled={busy} onClick={() => void save(connection.folder)}>
                Save a test file
              </button>
            )}
          </div>
        </>
      ) : (
        <p>This browser cannot save to a folder. Open this page in Chrome or Edge.</p>
      )}

      <p role="status">{message}</p>

      {onInstall && (
        <button type="button" onClick={onInstall}>
          Install this app
        </button>
      )}

      <h2>How to use this page</h2>
      <ol>
        <li>Press Choose folder and pick a folder in Google Drive.</li>
        <li>If the browser asks to let the app change files, allow it.</li>
        <li>Press Save a test file, then look for the file in that folder.</li>
        <li>Restart your computer and open this page again. If you see Reconnect folder, press it.</li>
      </ol>

      <ul>
        <li>Installed: {yesNo(status.installed)}</li>
        <li>Ready to work offline: {yesNo(status.offlineReady)}</li>
        <li>Version: {status.version}</li>
      </ul>
    </>
  );
}
