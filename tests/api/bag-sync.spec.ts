import { test, expect } from '../../fixtures';
import { csrfHeaders } from '../../utils/csrf';

// The browser's bag is untrusted input. Only a session is touched here, so this is safe to run on live.
test.describe('Bag sync endpoint', { tag: ['@regression', '@api'] }, () => {
  test('a product the shop does not sell is dropped from the bag', async ({ request }) => {
    const response = await request.post('/cart/sync', {
      headers: await csrfHeaders(request),
      data: { items: [{ variant_id: 999_999_999, quantity: 1 }] },
    });

    await expect(response).toBeOK();
    expect(await response.json()).toMatchObject({ items: [], summary: { count: 0, total: { cents: 0 } } });
  });

  for (const quantity of [0, -1, 1000]) {
    test(`a quantity of ${quantity} is rejected`, async ({ request }) => {
      const response = await request.post('/cart/sync', {
        headers: { ...(await csrfHeaders(request)), Accept: 'application/json' },
        data: { items: [{ variant_id: 1, quantity }] },
      });

      expect(response.status()).toBe(422);
      expect(await response.json()).toHaveProperty(['errors', 'items.0.quantity']);
    });
  }

  test('a request without a CSRF token is refused', async ({ request }) => {
    const response = await request.post('/cart/sync', { data: { items: [] } });

    expect(response.status()).toBe(419);
  });
});
