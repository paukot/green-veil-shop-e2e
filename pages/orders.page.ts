import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class OrdersPage extends BasePage {
  protected readonly path = '/account/orders';

  readonly heading: Locator;
  readonly orders: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1 });
    this.orders = page.getByRole('list', { name: 'Orders' }).getByRole('article');
  }

  order(number: string): Locator {
    return this.orders.and(this.page.getByRole('article', { name: number, exact: true }));
  }
}
