import type { Locator, Page } from '@playwright/test';

/** The slide-over bag opened from the header or after adding from a product page. */
export class BagDrawer {
  readonly dialog: Locator;
  readonly viewBagLink: Locator;
  readonly closeButton: Locator;
  /** The badge next to the title, read out as "2 items". */
  readonly itemCount: Locator;

  constructor(page: Page) {
    this.dialog = page.getByRole('dialog', { name: 'Your bag' });
    this.viewBagLink = this.dialog.getByRole('link', { name: /view bag/i });
    this.closeButton = this.dialog.getByRole('button', { name: 'Close' });
    this.itemCount = this.dialog.getByText(/^\d+ items?$/);
  }

  line(productName: string): Locator {
    return this.dialog
      .getByRole('list', { name: 'Bag items' })
      .getByRole('listitem', { name: productName, exact: true });
  }
}
