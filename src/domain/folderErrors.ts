export interface Attempt {
  during: 'open' | 'save';
  /** Whether the screen already shows a folder (and so might offer Reconnect). */
  hasFolder: boolean;
}

export function explainFolderError(error: unknown, { during, hasFolder }: Attempt): string {
  const name = error instanceof Error ? error.name : 'unknown';
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return hasFolder
      ? 'The app was not allowed to use that folder. Press Reconnect folder, or choose a different folder.'
      : 'The app was not allowed to use that folder. Choose a folder and allow the app to change files.';
  }
  if (name === 'NotFoundError') {
    return 'The app could not find that folder. If it is in Google Drive, wait a minute and try again. If it has moved, choose a different folder.';
  }
  return during === 'save'
    ? `The file could not be saved. Check that there is space and try again. Details for help: ${name}`
    : `The folder could not be opened. Try again, or choose a different folder. Details for help: ${name}`;
}
