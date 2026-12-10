import { test, expect } from '../../../fixtures';

test.describe('Sign in', { tag: '@regression' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('submitting an empty form asks for the email and password', async ({ page, loginPage }) => {
    await loginPage.submitButton.click();

    await expect(loginPage.errors).toHaveText(['The email field is required.', 'The password field is required.']);
    await expect(page).toHaveURL('/login');
  });

  test('unknown credentials are rejected', async ({ page, loginPage }) => {
    // A fresh address each time, so repeated runs never trip a per-account rate limit.
    await loginPage.email.fill(`nobody-${Date.now()}@example.com`);
    await loginPage.password.fill('not-a-real-password-1');

    await loginPage.submitButton.click();

    await expect(loginPage.errors).toHaveText('These credentials do not match our records.');
    await expect(page).toHaveURL('/login');
    await expect(loginPage.header.signInLink).toBeVisible();
  });
});
