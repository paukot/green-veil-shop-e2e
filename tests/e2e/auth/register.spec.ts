import { test, expect } from '../../../fixtures';

// Both submissions fail validation, so no account is ever created.

test.describe('Registration', { tag: ['@regression', '@rate-limited'] }, () => {
  test.beforeEach(async ({ registerPage }) => {
    await registerPage.goto();
  });

  test('submitting an empty form asks for every required field', async ({ page, registerPage }) => {
    await registerPage.submit();

    await expect(registerPage.errors).toHaveText([
      'The name field is required.',
      'The email field is required.',
      'The password field is required.',
    ]);
    await expect(page).toHaveURL('/register');
  });

  test('passwords that do not match are rejected', async ({ page, registerPage }) => {
    await registerPage.fullName.fill('E2E Tester');
    await registerPage.email.fill('e2e.tester@example.com');
    await registerPage.password.fill('Password123!');
    await registerPage.confirmPassword.fill('Different123!');

    await registerPage.submit();

    await expect(registerPage.errors).toHaveText('The password field confirmation does not match.');
    await expect(page).toHaveURL('/register');
  });
});
