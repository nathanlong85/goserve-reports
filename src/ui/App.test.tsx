import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { App } from './App.tsx';

it('shows the app name', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1, name: 'GoServe Reports' })).toBeInTheDocument();
});
