import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ProductCard } from './components/product-card';

export class HomePage extends BasePage {
  protected readonly path = '/';

  /** The opening banner: the page's main heading and one link into the catalogue. */
  readonly hero: Locator;
  readonly shopCollectionLink: Locator;
  readonly featuredHeading: Locator;
  readonly featuredProducts: Locator;
  readonly departments: Locator;
  readonly collections: Locator;
  readonly offers: Locator;

  constructor(page: Page) {
    super(page);
    this.hero = page.getByRole('region').filter({ has: page.getByRole('heading', { level: 1 }) });
    this.shopCollectionLink = this.hero.getByRole('link', { name: 'Shop collection' });
    this.featuredHeading = page.getByRole('heading', { name: 'Featured products' });
    this.featuredProducts = page.getByRole('list', { name: 'Featured products' }).getByRole('article');
    this.departments = page.getByRole('region', { name: 'Shop by category' });
    this.collections = page.getByRole('region', { name: 'Featured collections' });
    this.offers = page.getByRole('list', { name: 'Promotions' });
  }

  /** The visible carousel slide, announced as "2 of 4". */
  slide(position: number): Locator {
    return this.collections.getByRole('group', { name: new RegExp(`^${position} of \\d+$`) });
  }

  featuredCard(index: number): ProductCard {
    return new ProductCard(this.featuredProducts.nth(index));
  }
}
