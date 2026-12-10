import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ProductCard } from './components/product-card';

export class WishlistPage extends BasePage {
  protected readonly path = '/favourites';

  readonly emptyHeading: Locator;
  readonly discoverLink: Locator;
  readonly savedProducts: Locator;

  constructor(page: Page) {
    super(page);
    this.emptyHeading = page.getByRole('heading', { name: 'Your wishlist is empty' });
    this.discoverLink = page.getByRole('link', { name: 'Discover products' });
    this.savedProducts = page.getByRole('list', { name: 'Saved products' }).getByRole('article');
  }

  card(index: number): ProductCard {
    return new ProductCard(this.savedProducts.nth(index));
  }
}
