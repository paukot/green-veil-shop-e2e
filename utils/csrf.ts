import type { APIRequestContext } from '@playwright/test';

/**
 * Laravel hands every visitor an XSRF-TOKEN cookie and expects it back as a header on each
 * request that changes something. Visits the shop once and returns that header.
 */
export async function csrfHeaders(request: APIRequestContext): Promise<Record<string, string>> {
  await request.get('/login');
  const { cookies } = await request.storageState();
  const token = cookies.find(({ name }) => name === 'XSRF-TOKEN');
  if (!token) throw new Error('The shop did not set an XSRF-TOKEN cookie');
  return { 'X-XSRF-TOKEN': decodeURIComponent(token.value) };
}
