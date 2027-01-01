export function explainFolderError(error: unknown): string {
  const name = error instanceof Error ? error.name : 'unknown';
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'The app was not allowed to use that folder. Press Reconnect folder, or choose a different folder.';
  }
  if (name === 'NotFoundError') {
    return 'The app could not find that folder. It may have been moved, or Google Drive may not be ready. Choose a different folder.';
  }
  return `The file could not be saved. Check that there is space and try again. Details for help: ${name}`;
}
