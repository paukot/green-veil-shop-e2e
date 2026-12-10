import type { Page, Response } from '@playwright/test';

/**
 * The bag and the wishlist live in the browser and are copied to the server in the
 * background, while their pages are rendered from the server's copy. Leaving the
 * page before that request finishes loses the change, so wait for it after every one.
 *
 * Call this *before* the click that makes the change, then await the result.
 */
export function waitForSync(page: Page, list: 'cart' | 'favourites'): Promise<Response> {
  return page.waitForResponse((response) => response.url().endsWith(`/${list}/sync`) && response.ok());
}
