import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

export const DEFAULT_BASE_URL = 'https://greenveil.paulinakot.dev';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Resolve and validate the storefront URL under test.
 *
 * The default target is the live public deployment, so we refuse anything that
 * is neither https nor a local dev host. That catches typos (e.g. a bare
 * hostname or `ftp://`) before a run starts instead of mid-suite.
 */
export function resolveBaseUrl(raw: string | undefined = process.env.BASE_URL): string {
  const value = raw?.trim() || DEFAULT_BASE_URL;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`BASE_URL is not a valid URL: "${value}"`);
  }

  const isLocal = LOCAL_HOSTS.has(url.hostname);
  if (url.protocol !== 'https:' && !(isLocal && url.protocol === 'http:')) {
    throw new Error(`BASE_URL must be https (or http on localhost), got: "${value}"`);
  }

  // Origin only: no trailing slash or path, so page.goto('/products') joins cleanly.
  return url.origin;
}

export const env = {
  baseURL: resolveBaseUrl(),
  isCI: !!process.env.CI,
  /** Opt in to the full browser matrix: ALL_BROWSERS=1 npm test */
  allBrowsers: !!process.env.ALL_BROWSERS,
  /** Tests tagged @write create data on the server, so they only run when asked for. */
  runWriteTests: !!process.env.RUN_WRITE_TESTS,
  /** The shop's seeded demo shopper; its README publishes these for visitors to use. */
  demoCustomer: {
    email: process.env.DEMO_CUSTOMER_EMAIL || 'customer@example.com',
    password: process.env.DEMO_CUSTOMER_PASSWORD || 'password',
  },
} as const;
