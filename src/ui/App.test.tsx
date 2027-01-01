import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { App } from './App.tsx';

afterEach(() => vi.unstubAllGlobals());

it('shows the app name', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1, name: 'GoServe Reports' })).toBeInTheDocument();
});

it("saves a file named with today's date to the chosen folder", async () => {
  const names: string[] = [];
  let written = '';
  const file = {
    createWritable: () =>
      Promise.resolve({
        write: (text: string) => Promise.resolve(void (written = text)),
        close: () => Promise.resolve(),
      }),
    getFile: () => Promise.resolve({ text: () => Promise.resolve(written) }),
  };
  const handle = {
    name: 'Reports',
    queryPermission: () => Promise.resolve('granted'),
    getFileHandle: (name: string, options?: { create?: boolean }) => {
      if (!options?.create && !names.includes(name)) {
        return Promise.reject(Object.assign(new Error(), { name: 'NotFoundError' }));
      }
      names.push(name);
      return Promise.resolve(file);
    },
  };
  vi.stubGlobal('showDirectoryPicker', () => Promise.resolve(handle));
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Choose folder' }));
  await user.click(await screen.findByRole('button', { name: 'Save a test file' }));
  expect(await screen.findByText(/matches/)).toBeInTheDocument();
  expect(names[0]).toMatch(new RegExp(`^goserve-trial-${new Date().getFullYear()}-`));
});
