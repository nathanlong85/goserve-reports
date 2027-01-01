import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['dist', 'coverage', 'playwright-report', 'test-results', '.superpowers']),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    // The domain layer is pure logic (CLAUDE.md).
    files: ['src/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: ['react', 'react-dom*', 'node:*', '**/adapters', '**/adapters/*', '**/ui', '**/ui/*'] },
      ],
      'no-restricted-globals': [
        'error',
        'window', 'document', 'navigator', 'location', 'self', 'globalThis', 'alert',
        'localStorage', 'sessionStorage', 'indexedDB', 'fetch', 'XMLHttpRequest', 'WebSocket', 'Worker',
      ],
      'no-restricted-syntax': ['error', 'ImportExpression'],
    },
  },
);
