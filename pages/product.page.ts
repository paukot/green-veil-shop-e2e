import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProductPage extends BasePage {
  protected readonly path = '/products';

  readonly heading: Locator;
  /** The buy box: everything next to the gallery. */
  readonly details: Locator;
  readonly price: Locator;
  readonly availability: Locator;
  readonly quantity: Locator;
  readonly increaseQuantity: Locator;
  readonly decreaseQuantity: Locator;
  readonly addToBagButton: Locator;
  /** Values of the short facts under the button, e.g. "Free over €50". */
  readonly keyFacts: Locator;
  readonly gallery: Locator;
  readonly thumbnails: Locator;
  readonly enlargeButton: Locator;
  readonly lightbox: Locator;
  readonly reviews: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1 });
    this.details = page.getByRole('region').filter({ has: this.heading });
    this.price = this.details.getByRole('paragraph').filter({ hasText: /^\s*€/ });
    this.availability = this.details.getByRole('status', { name: 'Availability' });
    this.quantity = this.details.getByRole('status', { name: 'Current quantity' });
    this.increaseQuantity = this.details.getByRole('button', { name: /^increase quantity/i });
    this.decreaseQuantity = this.details.getByRole('button', { name: /^decrease quantity/i });
    this.addToBagButton = this.details.getByRole('button', { name: 'Add to bag', exact: true });
    this.keyFacts = this.details.getByRole('definition');
    this.gallery = page.getByRole('group', { name: 'Product gallery' });
    this.thumbnails = this.gallery.getByRole('button', { name: /^show image \d+ of \d+$/i });
    this.enlargeButton = this.gallery.getByRole('button', { name: /^enlarge image/i });
    this.lightbox = page.getByRole('dialog', { name: /^images of/i });
    this.reviews = page.getByRole('region', { name: 'Reviews' });
  }

  async open(slug: string): Promise<void> {
    await this.page.goto(`${this.path}/${slug}`);
  }

  option(group: string, value?: string): Locator {
    const options = this.details.getByRole('radiogroup', { name: group }).getByRole('radio');
    return value ? options.and(this.page.getByRole('radio', { name: value })) : options;
  }

  tab(name: string): Locator {
    return this.page.getByRole('tab', { name, exact: true });
  }

  tabPanel(name: string): Locator {
    return this.page.getByRole('tabpanel', { name, exact: true });
  }
}
