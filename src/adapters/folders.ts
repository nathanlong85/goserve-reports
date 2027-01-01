// Browser-only (File System Access API). Covered by the feature tests in e2e/trial.spec.ts.
import type { FolderAccess, Permission, SavedFolder } from '../domain/folder.ts';
import { forgetHandle, loadHandle, saveHandle } from './handleStore.ts';

// TypeScript's DOM library does not include these yet.
type Handle = FileSystemDirectoryHandle & {
  queryPermission(options: { mode: 'readwrite' }): Promise<Permission>;
  requestPermission(options: { mode: 'readwrite' }): Promise<Permission>;
};
type PickerWindow = Window & {
  showDirectoryPicker?: (options: { mode: 'readwrite'; id: string }) => Promise<Handle>;
};

/** "report.txt", then "report (2).txt" and so on until no file has the name. */
async function unusedName(handle: Handle, fileName: string): Promise<string> {
  const dot = fileName.lastIndexOf('.');
  const [base, extension] = dot > 0 ? [fileName.slice(0, dot), fileName.slice(dot)] : [fileName, ''];
  for (let number = 1; number <= 1000; number++) {
    const name = number === 1 ? fileName : `${base} (${number})${extension}`;
    try {
      await handle.getFileHandle(name);
    } catch (error) {
      if (error instanceof Error && error.name === 'NotFoundError') return name;
      // TypeMismatchError means a folder has this name, so try the next one.
      if (!(error instanceof Error && error.name === 'TypeMismatchError')) throw error;
    }
  }
  throw new DOMException('Too many files with the same name', 'InvalidModificationError');
}

const folder = (handle: Handle): SavedFolder => ({
  name: handle.name,
  permission: () => handle.queryPermission({ mode: 'readwrite' }),
  askPermission: () => handle.requestPermission({ mode: 'readwrite' }),
  async writeText(fileName, text) {
    const name = await unusedName(handle, fileName);
    const file = await handle.getFileHandle(name, { create: true });
    try {
      const writer = await file.createWritable();
      try {
        await writer.write(text);
        await writer.close();
      } catch (error) {
        await writer.abort().catch(() => {});
        throw error;
      }
    } catch (error) {
      // The file is new (see unusedName), so removing it cannot lose anything.
      await handle.removeEntry(name).catch(() => {});
      throw error;
    }
    return name;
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
        // Otherwise the next visit would quietly go back to the earlier folder.
        await forgetHandle().catch(() => {});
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
