import type { FolderAccess, Permission, SavedFolder } from '../src/domain/folder.ts';

const domError = (name: string) => Object.assign(new Error(name), { name });

export interface Behaviour {
  supported?: boolean;
  /** Folder already remembered from an earlier visit. */
  saved?: string;
  permission?: Permission;
  /** What the person answers when asked to reconnect. */
  answer?: Permission;
  /** Folder names the picker returns in turn; null means cancel. */
  picks?: (string | null)[];
  pickError?: string;
  writeError?: string;
  readsBack?: string;
  canRemember?: boolean;
  /** Keeps the write pending until release() is called. */
  slow?: boolean;
}

export function fakeFolders(behaviour: Behaviour = {}) {
  const files = new Map<string, string>();
  const picks = [...(behaviour.picks ?? ['Reports'])];
  let permission = behaviour.permission ?? 'granted';
  let release = () => {};
  const gate = new Promise<void>((resolve) => (release = resolve));

  const folder = (name: string): SavedFolder => ({
    name,
    permission: () => Promise.resolve(permission),
    askPermission: () => {
      permission = behaviour.answer ?? 'granted';
      return Promise.resolve(permission);
    },
    async writeText(fileName, text) {
      if (behaviour.slow) await gate;
      if (behaviour.writeError) throw domError(behaviour.writeError);
      files.set(fileName, text);
    },
    readText: (fileName) => Promise.resolve(behaviour.readsBack ?? files.get(fileName) ?? ''),
  });

  const access: FolderAccess = {
    supported: behaviour.supported ?? true,
    pick: () => {
      if (behaviour.pickError) return Promise.reject(domError(behaviour.pickError));
      const name = picks.shift() ?? null;
      if (name === null) return Promise.resolve(null);
      permission = 'granted';
      return Promise.resolve({ folder: folder(name), remembered: behaviour.canRemember ?? true });
    },
    remembered: () => Promise.resolve(behaviour.saved ? folder(behaviour.saved) : null),
  };
  return { access, files, release: () => release() };
}
