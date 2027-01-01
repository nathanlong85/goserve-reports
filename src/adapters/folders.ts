// Browser-only (File System Access API). Covered by the feature tests in e2e/trial.spec.ts.
import type { FolderAccess, Permission, SavedFolder } from '../domain/folder.ts';
import { loadHandle, saveHandle } from './handleStore.ts';

// TypeScript's DOM library does not include these yet.
type Handle = FileSystemDirectoryHandle & {
  queryPermission(options: { mode: 'readwrite' }): Promise<Permission>;
  requestPermission(options: { mode: 'readwrite' }): Promise<Permission>;
};
type PickerWindow = Window & {
  showDirectoryPicker?: (options: { mode: 'readwrite'; id: string }) => Promise<Handle>;
};

const folder = (handle: Handle): SavedFolder => ({
  name: handle.name,
  permission: () => handle.queryPermission({ mode: 'readwrite' }),
  askPermission: () => handle.requestPermission({ mode: 'readwrite' }),
  async writeText(fileName, text) {
    const file = await handle.getFileHandle(fileName, { create: true });
    const writer = await file.createWritable();
    await writer.write(text);
    await writer.close();
  },
  async readText(fileName) {
    const file = await handle.getFileHandle(fileName);
    return (await file.getFile()).text();
  },
});

export function browserFolders(): FolderAccess {
  const picker = (window as PickerWindow).showDirectoryPicker?.bind(window);
  return {
    supported: !!picker,
    async pick() {
      if (!picker) return null;
      let handle: Handle;
      try {
        handle = await picker({ mode: 'readwrite', id: 'goserve-reports' });
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return null;
        throw error;
      }
      let remembered = true;
      try {
        await saveHandle(handle);
      } catch {
        remembered = false;
      }
      return { folder: folder(handle), remembered };
    },
    async remembered() {
      try {
        const handle = await loadHandle();
        return handle ? folder(handle as Handle) : null;
      } catch {
        return null;
      }
    },
  };
}
