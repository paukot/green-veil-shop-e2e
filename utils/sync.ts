import type { Page, Response } from '@playwright/test';

/**
 * The bag lives in the browser and is copied to the server in the background. The Checkout
 * button waits for that copy, but a test that jumps ahead with `page.goto` does not, so
 * wait for the request after every change.
 *
 * Call this *before* the click that makes the change, then await the result.
 */
export function waitForBagSync(page: Page): Promise<Response> {
  return page.waitForResponse((response) => response.url().endsWith('/cart/sync') && response.ok());
}
