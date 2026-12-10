import type { Locator, Page } from '@playwright/test';

export class MobileMenu {
  readonly dialog: Locator;
  readonly nav: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    this.dialog = page.getByRole('dialog', { name: 'Menu' });
    this.nav = this.dialog.getByRole('navigation', { name: 'Mobile' });
    this.closeButton = this.dialog.getByRole('button', { name: 'Close' });
  }
}
