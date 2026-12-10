import type { Locator } from '@playwright/test';
import { parseEuro } from '../../utils/money';
import { waitForSync } from '../../utils/sync';

/**
 * Matches a card's price paragraph ("€x", "from €x", "€x was €y") and not the
 * unit-price paragraph under it, which starts with the pack size.
 */
export const CARD_PRICE = /^\s*(from\s*)?€/i;

/** One product tile in a listing. */
export class ProductCard {
  readonly nameLink: Locator;
  readonly price: Locator;
  readonly favouriteButton: Locator;
  readonly quickAddButton: Locator;
  readonly removeFromBagButton: Locator;

  constructor(readonly root: Locator) {
    // The image link is aria-hidden, so the heading link is the one users hear.
    this.nameLink = root.getByRole('heading').getByRole('link');
    this.price = root.getByRole('paragraph').filter({ hasText: CARD_PRICE });
    this.favouriteButton = root.getByRole('button', { name: /to favourites$/i });
    // "Add another … to bag" appears once the product is in the bag, so exclude it.
    this.quickAddButton = root.getByRole('button', { name: /^add (?!another ).+ to bag$/i });
    this.removeFromBagButton = root.getByRole('button', { name: /^remove .+ from bag$/i });
  }

  async name(): Promise<string> {
    return (await this.nameLink.innerText()).trim();
  }

  /** Product path, e.g. "/products/some-slug". Names are not unique, paths are. */
  async path(): Promise<string> {
    const href = await this.nameLink.getAttribute('href');
    if (!href) throw new Error('Product card has no link target');
    return href;
  }

  async currentPrice(): Promise<number> {
    return parseEuro(await this.price.innerText());
  }

  async open(): Promise<void> {
    await this.nameLink.click();
  }

  /** Quick add (single-variant products only). Resolves once the server has the bag. */
  async addToBag(): Promise<void> {
    const synced = waitForSync(this.root.page(), 'cart');
    await this.quickAddButton.click();
    await synced;
  }

  /** Taps the heart. Resolves once the server has the wishlist. */
  async saveToWishlist(): Promise<void> {
    const synced = waitForSync(this.root.page(), 'favourites');
    await this.favouriteButton.click();
    await synced;
  }
}
