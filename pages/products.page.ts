import type { Locator, Page } from '@playwright/test';
import { CatalogPage } from './catalog.page';

export class ProductsPage extends CatalogPage {
  protected readonly path = '/products';

  /** Links to every department, beside the page title. */
  readonly departments: Locator;

  constructor(page: Page) {
    super(page);
    this.departments = page.getByRole('navigation', { name: 'Departments' });
  }

  /** Opens the first product on the page and returns its name. */
  async openFirstProduct(): Promise<string> {
    const card = this.card(0);
    const name = await card.name();
    await card.open();
    return name;
  }
}
