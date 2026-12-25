import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  protected readonly path = '/login';

  readonly email: Locator;
  readonly password: Locator;
  readonly submitButton: Locator;
  readonly errors: Locator;

  constructor(page: Page) {
    super(page);
    const main = page.getByRole('main');
    this.email = main.getByRole('textbox', { name: 'Email Address' });
    this.password = main.getByRole('textbox', { name: 'Password', exact: true });
    this.submitButton = main.getByRole('button', { name: 'Sign In' });
    this.errors = main.getByRole('alert');
  }

  async signIn(email: string, password: string): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submitButton.click();
  }
}
