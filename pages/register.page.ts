import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class RegisterPage extends BasePage {
  protected readonly path = '/register';

  readonly fullName: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly confirmPassword: Locator;
  readonly errors: Locator;
  private readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    const main = page.getByRole('main');
    this.fullName = main.getByRole('textbox', { name: 'Full Name' });
    this.email = main.getByRole('textbox', { name: 'Email Address' });
    this.password = main.getByRole('textbox', { name: 'Password', exact: true });
    this.confirmPassword = main.getByRole('textbox', { name: 'Confirm Password' });
    this.submitButton = main.getByRole('button', { name: 'Create Account' });
    this.errors = main.getByRole('alert');
  }

  async submit(): Promise<void> {
    const response = this.page.waitForResponse(
      (candidate) => candidate.url().endsWith(this.path) && candidate.request().method() === 'POST',
    );
    await this.submitButton.click();
    // The page shows nothing when throttled, so say so here instead of timing out on a missing error.
    expect((await response).status(), 'rate limited: the shop accepts 5 sign-ups a minute').not.toBe(429);
  }
}
