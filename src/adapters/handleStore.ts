// Browser-only (IndexedDB). Covered by the feature tests in e2e/trial.spec.ts.
const DATABASE = 'goserve-reports';
const STORE = 'folder';
const KEY = 'chosen';

const done = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Browser storage failed'));
  });

async function withStore<T>(mode: IDBTransactionMode, use: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const opening = indexedDB.open(DATABASE, 1);
  opening.onupgradeneeded = () => opening.result.createObjectStore(STORE);
  const database = await done(opening);
  try {
    const transaction = database.transaction(STORE, mode);
    const finished = new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error ?? new Error('Browser storage failed'));
    });
    const result = await done(use(transaction.objectStore(STORE)));
    await finished;
    return result;
  } finally {
    database.close();
  }
}

export async function saveHandle(handle: FileSystemDirectoryHandle): Promise<void> {
  await withStore('readwrite', (store) => store.put(handle, KEY));
}

export async function loadHandle(): Promise<FileSystemDirectoryHandle | null> {
  const handle = await withStore<unknown>('readonly', (store) => store.get(KEY));
  return (handle as FileSystemDirectoryHandle | undefined) ?? null;
}

export async function forgetHandle(): Promise<void> {
  await withStore('readwrite', (store) => store.delete(KEY));
}
