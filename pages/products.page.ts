import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProductsPage extends BasePage {
  protected readonly path = '/products';

  readonly productList: Locator;
  readonly productCards: Locator;

  constructor(page: Page) {
    super(page);
    this.productList = page.getByRole('list', { name: 'Products' });
    // Each card is an <article>; the image link is aria-hidden so role queries skip it.
    this.productCards = this.productList.getByRole('article');
  }

  /** Clicks the name link of the first product card and returns that product's name. */
  async openFirstProduct(): Promise<string> {
    const nameLink = this.productCards.first().getByRole('link').first();
    const name = (await nameLink.innerText()).trim();
    await nameLink.click();
    return name;
  }
}
