import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test';
import { env } from './utils/env';

/**
 * The target is a live public deployment, so the defaults are deliberately gentle:
 * chromium only, few workers, and no tests that create data unless asked for. See https://playwright.dev/docs/test-configuration.
 */

// A project's grepInvert replaces any config-level one, so every project sets it.
const defaultExcludes = env.runWriteTests ? [] : [/@write/];
// Once is enough for tests that create data, use up a rate limit or never open a page.
const otherBrowserExcludes = [/@write/, /@rate-limited/, /@api/];
// The primary nav and filter sidebar are hidden below the lg breakpoint, so those checks are tagged @desktop.
const mobileExcludes = [...otherBrowserExcludes, /@desktop/];

const crossBrowserProjects: NonNullable<PlaywrightTestConfig['projects']> = [
  { name: 'firefox', use: { ...devices['Desktop Firefox'] }, grepInvert: otherBrowserExcludes },
  { name: 'webkit', use: { ...devices['Desktop Safari'] }, grepInvert: otherBrowserExcludes },
  { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, grepInvert: mobileExcludes },
  { name: 'mobile-safari', use: { ...devices['iPhone 14'] }, grepInvert: mobileExcludes },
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
    ? [['github'], ['html', { open: 'never' }], ['blob']]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: env.baseURL,
    // Local dev sites use a certificate authority that Node does not know about.
    ignoreHTTPSErrors: new URL(env.baseURL).hostname.endsWith('.test'),
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, grepInvert: defaultExcludes },
    // Opt in with ALL_BROWSERS=1 (used by the nightly CI job).
    ...(env.allBrowsers ? crossBrowserProjects : []),
  ],
});
