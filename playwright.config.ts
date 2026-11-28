import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test';
import { env } from './utils/env';

/**
 * The target is a live public deployment, so the defaults are deliberately gentle:
 * chromium only, few workers, read-only tests. See https://playwright.dev/docs/test-configuration.
 */

const crossBrowserProjects: NonNullable<PlaywrightTestConfig['projects']> = [
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  // The primary nav is CSS-hidden below the lg breakpoint, so desktop-only checks are tagged @desktop.
  { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, grepInvert: /@desktop/ },
  { name: 'mobile-safari', use: { ...devices['iPhone 14'] }, grepInvert: /@desktop/ },
];

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 7_000 },

  fullyParallel: true,
  /* Fail the build on CI if test.only is left in the source. */
  forbidOnly: env.isCI,
  retries: env.isCI ? 2 : 0,
  /* Low concurrency: we are testing someone's (our own) live server, not a throwaway container. */
  workers: env.isCI ? 1 : 2,

  reporter: env.isCI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: env.baseURL,
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // Opt in with ALL_BROWSERS=1 (used by the nightly CI job).
    ...(env.allBrowsers ? crossBrowserProjects : []),
  ],
});
