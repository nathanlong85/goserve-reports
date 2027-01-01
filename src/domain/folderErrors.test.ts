import { describe, expect, it } from 'vitest';
import { explainFolderError } from './folderErrors.ts';

const named = (name: string) => Object.assign(new Error('x'), { name });

describe('explainFolderError', () => {
  it.each(['NotAllowedError', 'SecurityError'])('says %s means the app was not allowed', (name) => {
    expect(explainFolderError(named(name))).toBe(
      'The app was not allowed to use that folder. Press Reconnect folder, or choose a different folder.',
    );
  });

  it('says a missing folder may have moved', () => {
    expect(explainFolderError(named('NotFoundError'))).toBe(
      'The app could not find that folder. It may have been moved, or Google Drive may not be ready. Choose a different folder.',
    );
  });

  it('gives a next step and a detail for anything else', () => {
    expect(explainFolderError(named('QuotaExceededError'))).toBe(
      'The file could not be saved. Check that there is space and try again. Details for help: QuotaExceededError',
    );
    expect(explainFolderError('boom')).toBe(
      'The file could not be saved. Check that there is space and try again. Details for help: unknown',
    );
  });
});
