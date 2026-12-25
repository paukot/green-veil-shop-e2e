import type { Locator, Page } from '@playwright/test';
import type { Shopper } from '../test-data/customers';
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

  async register({ name, email, password }: Shopper): Promise<void> {
    await this.fullName.fill(name);
    await this.email.fill(email);
    await this.password.fill(password);
    await this.confirmPassword.fill(password);
    await this.submit();
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }
}
