import type { Locator, Page } from '@playwright/test';
import { SiteHeader } from './components/site-header';

/**
 * Shared chrome that appears on every storefront page.
 * Locators are readonly fields so they are resolved lazily and reused.
 */
export abstract class BasePage {
  /** Path relative to baseURL, e.g. '/' or '/products'. */
  protected abstract readonly path: string;

  readonly header: SiteHeader;
  readonly footerNav: Locator;
  readonly breadcrumb: Locator;

  constructor(protected readonly page: Page) {
    this.header = new SiteHeader(page);
    this.footerNav = page.getByRole('navigation', { name: 'Footer' });
    this.breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }
}
