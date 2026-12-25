import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class OrderConfirmationPage extends BasePage {
  protected readonly path = '/checkout/success';

  readonly heading: Locator;
  readonly orderNumber: Locator;
  readonly paymentStatus: Locator;
  readonly totalDue: Locator;

  constructor(page: Page) {
    super(page);
    const main = page.getByRole('main');
    this.heading = main.getByRole('heading', { level: 1 });
    this.orderNumber = main.getByText(/^GV-[A-Z0-9]{8}$/);
    this.paymentStatus = main.getByRole('status', { name: 'Payment status' });
    this.totalDue = main.getByRole('group', { name: 'Total due' }).getByRole('definition');
  }
}
