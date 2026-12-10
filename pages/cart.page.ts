import { expect, type Locator, type Page } from '@playwright/test';
import { waitForSync } from '../utils/sync';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
  protected readonly path = '/cart';

  readonly lines: Locator;
  readonly savedItems: Locator;
  readonly emptyHeading: Locator;
  readonly freeDeliveryMessage: Locator;
  readonly summary: Locator;
  readonly priceBreakdown: Locator;
  readonly estimatedTotal: Locator;
  readonly checkoutButton: Locator;
  readonly promoInput: Locator;
  readonly applyPromoButton: Locator;
  readonly promoError: Locator;
  readonly promoStatus: Locator;
  readonly offers: Locator;

  constructor(page: Page) {
    super(page);
    const main = page.getByRole('main');
    this.lines = main.getByRole('list', { name: 'Bag items' }).getByRole('listitem');
    this.savedItems = main.getByRole('list', { name: 'Saved items' }).getByRole('listitem');
    this.emptyHeading = main.getByRole('heading', { name: 'Your bag is empty' });
    this.freeDeliveryMessage = main
      .getByRole('region', { name: 'Your bag' })
      .getByRole('paragraph')
      .filter({ hasText: /free delivery/i });
    this.summary = main.getByRole('complementary', { name: 'Bag summary' });
    this.priceBreakdown = this.summary.getByRole('group', { name: 'Price breakdown' });
    this.estimatedTotal = this.summary.getByRole('group', { name: 'Estimated total' }).getByRole('definition');
    this.checkoutButton = this.summary.getByRole('button', { name: 'Checkout' });
    this.promoInput = this.summary.getByRole('textbox', { name: 'Promo code' });
    this.applyPromoButton = this.summary.getByRole('button', { name: /apply promo code/i });
    this.promoError = this.summary.getByRole('alert');
    this.promoStatus = this.summary.getByRole('status', { name: 'Promo code status' });
    this.offers = this.summary.getByRole('list', { name: 'Store offers' }).getByRole('listitem');
  }

  line(productName: string): Locator {
    return this.lines.and(this.page.getByRole('listitem', { name: productName, exact: true }));
  }

  quantity(line: Locator): Locator {
    return line.getByRole('status', { name: 'Current quantity' });
  }

  removeButton(line: Locator): Locator {
    return line.getByRole('button', { name: /from bag$/i });
  }

  saveForLaterButton(line: Locator): Locator {
    return line.getByRole('button', { name: /for later$/i });
  }

  offer(name: string): Locator {
    return this.offers.filter({ hasText: name });
  }

  /** Raises a line's quantity from 1 to `target`, waiting for the server after each click. */
  async raiseQuantity(line: Locator, target: number): Promise<void> {
    for (let next = 2; next <= target; next++) {
      const synced = waitForSync(this.page, 'cart');
      await line.getByRole('button', { name: /^increase quantity/i }).click();
      await synced;
      await expect(this.quantity(line)).toHaveText(String(next));
    }
  }
}
