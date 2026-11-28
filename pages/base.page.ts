import type { Locator, Page } from '@playwright/test';

/**
 * Shared chrome that appears on every storefront page.
 * Locators are readonly fields so they are resolved lazily and reused.
 */
export abstract class BasePage {
  /** Path relative to baseURL, e.g. '/' or '/products'. */
  protected abstract readonly path: string;

  readonly announcementBar: Locator;
  readonly primaryNav: Locator;
  readonly homeLink: Locator;

  constructor(protected readonly page: Page) {
    // <aside aria-label="Announcement"> exposes the ARIA "complementary" role.
    this.announcementBar = page.getByRole('complementary', { name: 'Announcement' });
    // Scope by name: the page can have more than one navigation landmark.
    this.primaryNav = page.getByRole('navigation', { name: 'Primary' });
    this.homeLink = page.getByRole('link', { name: 'Green Veil home' });
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }
}
