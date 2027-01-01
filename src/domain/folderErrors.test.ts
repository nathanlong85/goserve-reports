import { describe, expect, it } from 'vitest';
import { explainFolderError } from './folderErrors.ts';

const named = (name: string) => Object.assign(new Error('x'), { name });

const saving = { during: 'save', hasFolder: true } as const;

describe('explainFolderError', () => {
  it.each(['NotAllowedError', 'SecurityError'])('says %s means the app was not allowed', (name) => {
    expect(explainFolderError(named(name), saving)).toBe(
      'The app was not allowed to use that folder. Press Reconnect folder, or choose a different folder.',
    );
  });

  it('does not mention Reconnect when there is no folder yet', () => {
    expect(explainFolderError(named('SecurityError'), { during: 'open', hasFolder: false })).toBe(
      'The app was not allowed to use that folder. Choose a folder and allow the app to change files.',
    );
  });

  it('suggests waiting before choosing again when a folder is missing', () => {
    expect(explainFolderError(named('NotFoundError'), saving)).toBe(
      'The app could not find that folder. If it is in Google Drive, wait a minute and try again. If it has moved, choose a different folder.',
    );
  });

  it('gives a next step and a detail for anything else while saving', () => {
    expect(explainFolderError(named('QuotaExceededError'), saving)).toBe(
      'The file could not be saved. Check that there is space and try again. Details for help: QuotaExceededError',
    );
    expect(explainFolderError('boom', saving)).toContain('Details for help: unknown');
  });

  it('does not talk about saving when opening a folder failed', () => {
    expect(explainFolderError(named('UnknownError'), { during: 'open', hasFolder: false })).toBe(
      'The folder could not be opened. Try again, or choose a different folder. Details for help: UnknownError',
    );
  });
});
