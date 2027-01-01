export type Permission = 'granted' | 'prompt' | 'denied';

export interface SavedFolder {
  name: string;
  permission(): Promise<Permission>;
  askPermission(): Promise<Permission>;
  writeText(fileName: string, text: string): Promise<void>;
  readText(fileName: string): Promise<string>;
}

export interface FolderAccess {
  supported: boolean;
  /** Resolves to null when the person cancels the picker. */
  pick(): Promise<{ folder: SavedFolder; remembered: boolean } | null>;
  remembered(): Promise<SavedFolder | null>;
}
