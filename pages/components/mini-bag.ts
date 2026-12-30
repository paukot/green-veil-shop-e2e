import type { Locator, Page } from '@playwright/test';

/**
 * The bag that drops down under its header button, also after adding from a product page.
 * It has no close button: the header button, Escape or a click elsewhere closes it.
 */
export class MiniBag {
  readonly root: Locator;
  /** The badge next to the title, read out as "2 items". */
  readonly itemCount: Locator;
  readonly lines: Locator;
  readonly subtotal: Locator;
  readonly viewBagLink: Locator;
  readonly emptyHeading: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('group', { name: 'Your bag', exact: true });
    this.itemCount = this.root.getByText(/^\d+ items?$/);
    this.lines = this.root.getByRole('list', { name: 'Bag items' }).getByRole('listitem');
    this.subtotal = this.root.getByRole('group', { name: 'Subtotal' });
    this.viewBagLink = this.root.getByRole('link', { name: 'View bag' });
    this.emptyHeading = this.root.getByRole('heading', { name: 'Your bag is empty' });
  }

  line(productName: string): Locator {
    return this.lines.and(this.root.getByRole('listitem', { name: productName, exact: true }));
  }

  quantity(line: Locator): Locator {
    return line.getByRole('status', { name: 'Current quantity' });
  }

  increaseButton(line: Locator): Locator {
    return line.getByRole('button', { name: /^increase quantity/i });
  }

  removeButton(line: Locator): Locator {
    return line.getByRole('button', { name: /from bag$/i });
  }
}
