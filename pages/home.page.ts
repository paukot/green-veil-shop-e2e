import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class HomePage extends BasePage {
  protected readonly path = '/';

  readonly hero: Locator;
  readonly departments: Locator;
  readonly offers: Locator;
  readonly bestsellersHeading: Locator;
  readonly bestsellers: Locator;

  constructor(page: Page) {
    super(page);
    this.hero = page.getByRole('region', { name: 'Featured collections' });
    this.departments = page.getByRole('region', { name: 'Shop by ritual' });
    this.offers = page.getByRole('list', { name: 'Promotions' });
    this.bestsellersHeading = page.getByRole('heading', { name: 'Loved by our community' });
    this.bestsellers = page.getByRole('list', { name: 'Bestsellers' });
  }

  /** The visible carousel slide, announced as "2 of 4". */
  slide(position: number): Locator {
    return this.hero.getByRole('group', { name: new RegExp(`^${position} of \\d+$`) });
  }
}
