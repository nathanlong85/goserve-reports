import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { fakeFolders, type Behaviour } from '../../tests/fakeFolders.ts';
import { TrialPage } from './TrialPage.tsx';

const now = () => new Date(2027, 0, 2, 9, 5, 7);
const FILE = 'goserve-trial-2027-01-02-090507.txt';

function show(behaviour: Behaviour = {}, extra: { onInstall?: () => void; installed?: boolean; offlineReady?: boolean } = {}) {
  const fake = fakeFolders(behaviour);
  const user = userEvent.setup();
  render(
    <TrialPage
      folders={fake.access}
      status={{ installed: extra.installed ?? false, offlineReady: extra.offlineReady ?? false, version: 'v0.1.0' }}
      now={now}
      onInstall={extra.onInstall}
    />,
  );
  return { ...fake, user };
}
const button = (name: string) => screen.getByRole('button', { name });
const findButton = (name: string) => screen.findByRole('button', { name });
const noButton = (name: string) => expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
const status = () => screen.getByRole('status');

describe('TrialPage', () => {
  it('starts with only a way to choose a folder', () => {
    show();
    expect(button('Choose folder')).toBeInTheDocument();
    noButton('Save a test file');
    noButton('Reconnect folder');
    noButton('Install this app');
  });

  it('chooses a folder and saves a test file to it', async () => {
    const { user, files } = show();
    await user.click(button('Choose folder'));
    await user.click(await findButton('Save a test file'));
    expect(status()).toHaveTextContent(`Saved ${FILE} to Reports. The app read it back and it matches.`);
    expect([...files.keys()]).toEqual([FILE]);
    expect(button('Choose a different folder')).toBeInTheDocument();
  });

  it('says no folder was chosen and keeps the earlier one', async () => {
    const { user } = show({ picks: ['Reports', null] });
    await user.click(button('Choose folder'));
    await user.click(await findButton('Choose a different folder'));
    expect(status()).toHaveTextContent(
      'No folder was chosen. If Chrome asked to let the app change files, choose the folder again and allow it.',
    );
    expect(screen.getByText('Folder: Reports')).toBeInTheDocument();
  });

  it('announces the folder it connected to', async () => {
    const { user } = show();
    await user.click(button('Choose folder'));
    expect(status()).toHaveTextContent('Connected to Reports.');
  });

  it('announces reconnecting and moves to the save button', async () => {
    const { user } = show({ saved: 'Old folder', permission: 'prompt' });
    await user.click(await findButton('Reconnect folder'));
    expect(status()).toHaveTextContent('Connected to Old folder.');
    expect(button('Save a test file')).toHaveFocus();
  });

  it('offers Reconnect again when permission lapses while saving', async () => {
    const { user } = show({ saved: 'Old folder', lapsesOnWrite: true });
    await user.click(await findButton('Save a test file'));
    expect(await findButton('Reconnect folder')).toBeInTheDocument();
    expect(status()).toHaveTextContent('Press Reconnect folder');
  });

  it('says when the remembered folder cannot be checked', async () => {
    show({ rememberedError: 'UnknownError' });
    expect(await screen.findByText(/The folder could not be opened/)).toBeInTheDocument();
  });

  it('does not let a slow start replace a folder just chosen', async () => {
    const { user, release } = show({ saved: 'Old folder', slowStart: true, picks: ['New folder'] });
    await user.click(button('Choose folder'));
    release();
    await new Promise((resolve) => setTimeout(resolve));
    expect(screen.getByText('Folder: New folder')).toBeInTheDocument();
  });

  it('offers to save straight away when a remembered folder still has permission', async () => {
    show({ saved: 'Old folder' });
    expect(await findButton('Save a test file')).toBeInTheDocument();
    expect(screen.getByText('Folder: Old folder')).toBeInTheDocument();
    noButton('Reconnect folder');
  });

  it('asks to reconnect a remembered folder, then allows saving', async () => {
    const { user } = show({ saved: 'Old folder', permission: 'prompt' });
    const reconnect = await findButton('Reconnect folder');
    noButton('Save a test file');
    await user.click(reconnect);
    expect(await findButton('Save a test file')).toBeInTheDocument();
    noButton('Reconnect folder');
  });

  it('explains a refused permission', async () => {
    const { user } = show({ saved: 'Old folder', permission: 'prompt', answer: 'denied' });
    await user.click(await findButton('Reconnect folder'));
    expect(status()).toHaveTextContent('The app was not allowed to use that folder.');
    noButton('Save a test file');
  });

  it.each([
    ['NotFoundError', 'The app could not find that folder.'],
    ['QuotaExceededError', 'The file could not be saved.'],
  ])('explains %s when saving', async (writeError, message) => {
    const { user } = show({ saved: 'Old folder', writeError });
    await user.click(await findButton('Save a test file'));
    expect(status()).toHaveTextContent(message);
    expect(button('Choose a different folder')).toHaveAttribute('aria-disabled', 'false');
  });

  it('treats a file that reads back differently as not saved', async () => {
    const { user } = show({ saved: 'Old folder', readsBack: 'something else' });
    await user.click(await findButton('Save a test file'));
    expect(status()).toHaveTextContent('The file could not be saved.');
    expect(status()).toHaveTextContent('ReadBackMismatch');
  });

  it('explains a picker that fails', async () => {
    const { user } = show({ pickError: 'SecurityError' });
    await user.click(button('Choose folder'));
    expect(status()).toHaveTextContent('The app was not allowed to use that folder.');
  });

  it('says when the folder cannot be remembered, and still saves to it', async () => {
    const { user } = show({ canRemember: false });
    await user.click(button('Choose folder'));
    expect(status()).toHaveTextContent('This folder will work now, but the app cannot remember it for next time.');
    expect(await findButton('Save a test file')).toBeInTheDocument();
  });

  it('says when the browser cannot use folders', () => {
    show({ supported: false });
    expect(screen.getByText('This browser cannot save to a folder. Open this page in Chrome or Edge.')).toBeInTheDocument();
    noButton('Choose folder');
  });

  it('marks the buttons unavailable while saving, ignores clicks and keeps focus', async () => {
    const { user, release, files } = show({ saved: 'Old folder', slow: true });
    const save = await findButton('Save a test file');
    await user.click(save);
    expect(status()).toHaveTextContent('Saving the file. Please wait.');
    expect(save).toHaveAttribute('aria-disabled', 'true');
    expect(button('Choose a different folder')).toHaveAttribute('aria-disabled', 'true');
    await user.click(save);
    await user.click(button('Choose a different folder'));
    release();
    expect(await screen.findByText(/The app read it back/)).toBeInTheDocument();
    expect(files.size).toBe(1);
    expect(screen.getByText('Folder: Old folder')).toBeInTheDocument();
    expect(save).toHaveAttribute('aria-disabled', 'false');
  });

  it('offers installing when the browser does', async () => {
    const onInstall = vi.fn();
    const { user } = show({}, { onInstall });
    await user.click(button('Install this app'));
    expect(onInstall).toHaveBeenCalledOnce();
  });

  it.each([
    [false, 'Installed: no', 'Ready to work offline: no'],
    [true, 'Installed: yes', 'Ready to work offline: yes'],
  ])('shows the app state (%s)', (yes, installed, offline) => {
    show({}, { installed: yes, offlineReady: yes });
    expect(screen.getByText(installed)).toBeInTheDocument();
    expect(screen.getByText(offline)).toBeInTheDocument();
    expect(screen.getByText('Version: v0.1.0')).toBeInTheDocument();
  });

  it('explains how to use the page', () => {
    show();
    expect(screen.getByRole('heading', { name: 'How to use this page' })).toBeInTheDocument();
  });
});
