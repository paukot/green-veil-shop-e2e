import type { Locator, Page } from '@playwright/test';
import { CatalogPage } from './catalog.page';

export class CategoryPage extends CatalogPage {
  protected readonly path = '/categories';

  readonly subcategories: Locator;

  constructor(page: Page) {
    super(page);
    this.subcategories = page.getByRole('navigation', { name: 'Subcategories' });
  }

  async open(slug: string, query = ''): Promise<void> {
    await this.page.goto(`${this.path}/${slug}${query}`);
  }

  productsRegion(categoryName: string): Locator {
    return this.page.getByRole('region', { name: `Products in ${categoryName}` });
  }
}
