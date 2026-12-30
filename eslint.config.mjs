import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['**/.*/', 'node_modules/', 'playwright-report/', 'test-results/', 'blob-report/']),

  js.configs.recommended,
  tseslint.configs.recommended,

  {
    files: ['tests/**/*.ts', 'fixtures/**/*.ts', 'pages/**/*.ts'],
    extends: [playwright.configs['flat/recommended']],
    rules: {
      // Guardrails for a suite that runs against a live site: no sleeping, no focus/skip leftovers.
      'playwright/no-focused-test': 'error',
      'playwright/no-skipped-test': 'error',
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-force-option': 'error',
      'playwright/no-networkidle': 'error',
      // Roles, labels and text only: no CSS or XPath.
      'playwright/no-raw-locators': 'error',
      'playwright/prefer-web-first-assertions': 'error',
      'playwright/require-annotation-reason': 'error',
    },
  },
]);
