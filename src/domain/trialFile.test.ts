import { expect, it } from 'vitest';
import { trialFile } from './trialFile.ts';

it('names the file by local date and time so nothing is overwritten', () => {
  const file = trialFile(new Date(2027, 0, 2, 9, 5, 7));
  expect(file.name).toBe('goserve-trial-2027-01-02-090507.txt');
  expect(file.text).toBe('This is a test file from GoServe Reports. It is safe to delete.\n');
});
