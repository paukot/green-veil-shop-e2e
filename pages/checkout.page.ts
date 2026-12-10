import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CheckoutPage extends BasePage {
  protected readonly path = '/checkout';

  readonly heading: Locator;
  readonly fullName: Locator;
  readonly email: Locator;
  readonly addressLine1: Locator;
  readonly city: Locator;
  readonly postalCode: Locator;
  readonly total: Locator;
  readonly continueButton: Locator;
  readonly errorSummary: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1 });
    this.fullName = page.getByRole('textbox', { name: 'Full name', exact: true });
    this.email = page.getByRole('textbox', { name: 'Email', exact: true });
    this.addressLine1 = page.getByRole('textbox', { name: 'Address Line 1', exact: true });
    this.city = page.getByRole('textbox', { name: 'City', exact: true });
    this.postalCode = page.getByRole('textbox', { name: /^postal code/i });
    this.total = page.getByRole('group', { name: 'Total', exact: true }).getByRole('definition');
    // Small screens add a second, sticky copy of this button.
    this.continueButton = page.getByRole('button', { name: /continue to payment/i }).filter({ visible: true });
    this.errorSummary = page.getByRole('alert').filter({ hasText: 'Please fix' });
  }

  stepHeading(name: string): Locator {
    return this.page.getByRole('heading', { name, level: 2, exact: true });
  }

  deliveryOption(name: string): Locator {
    return this.page.getByRole('radio', { name, exact: true });
  }
}
