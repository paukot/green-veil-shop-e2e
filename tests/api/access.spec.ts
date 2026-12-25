import { test, expect } from '../../fixtures';

test.describe('Access rules', { tag: '@api' }, () => {
  for (const path of ['/account/orders', '/account/addresses', '/account/profile']) {
    test(`a guest asking for ${path} is sent to sign in`, { tag: '@regression' }, async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 });

      expect(response.status()).toBe(302);
      expect(new URL(response.headers().location).pathname).toBe('/login');
    });
  }

  test('only the session that placed a guest order can open it', { tag: '@write' }, async ({ page, placedOrder, request }) => {
    // page.request shares the shopper's cookies; request is a stranger who got hold of the link.
    const confirmation = `/checkout/success?order=${placedOrder.id}`;
    expect((await page.request.get(confirmation)).status()).toBe(200);
    expect((await request.get(confirmation)).status()).toBe(403);

    // An unpaid order has no invoice yet, but only its shopper is told so.
    const invoice = `/orders/${placedOrder.id}/invoice`;
    expect((await page.request.get(invoice)).status()).toBe(404);
    expect((await request.get(invoice)).status()).toBe(403);
  });
});
