import type { Locator, Page } from '@playwright/test';

/** The header on every storefront page, including the search box and department menus. */
export class SiteHeader {
  readonly root: Locator;
  readonly homeLink: Locator;
  readonly primaryNav: Locator;
  readonly searchButton: Locator;
  readonly search: Locator;
  readonly searchBox: Locator;
  readonly suggestions: Locator;
  readonly wishlistLink: Locator;
  readonly bagButton: Locator;
  readonly signInLink: Locator;
  /** Replaces the sign-in link once signed in. */
  readonly accountButton: Locator;
  readonly signOutButton: Locator;
  /** Only rendered on small screens. */
  readonly menuButton: Locator;

  constructor(private readonly page: Page) {
    this.homeLink = page.getByRole('link', { name: 'Green Veil home' });
    // Dialogs have their own <header>, also exposed as "banner", so pick the one with the logo.
    this.root = page.getByRole('banner').filter({ has: this.homeLink });
    // Scope by name: the page has several navigation landmarks.
    this.primaryNav = page.getByRole('navigation', { name: 'Primary' });
    this.searchButton = this.root.getByRole('button', { name: 'Search', exact: true });
    this.search = page.getByRole('search', { name: 'Product search' });
    this.searchBox = this.search.getByRole('combobox', { name: 'Search products' });
    this.suggestions = this.search.getByRole('listbox', { name: 'Search suggestions' });
    this.wishlistLink = this.root.getByRole('link', { name: /wishlist/i });
    this.bagButton = this.root.getByRole('button', { name: /shopping bag/i });
    this.signInLink = this.root.getByRole('link', { name: /sign in/i });
    this.accountButton = this.root.getByRole('button', { name: 'Your account' });
    this.signOutButton = this.root.getByRole('button', { name: 'Sign out' });
    this.menuButton = this.root.getByRole('button', { name: 'Menu', exact: true });
  }

  departmentMenuButton(department: string): Locator {
    return this.page.getByRole('button', { name: `${department} menu`, exact: true });
  }

  departmentMenu(department: string): Locator {
    return this.page.getByRole('region', { name: `${department} menu`, exact: true });
  }

  async openSearch(): Promise<void> {
    await this.searchButton.click();
  }

  async searchFor(term: string): Promise<void> {
    await this.openSearch();
    await this.searchBox.fill(term);
    await this.searchBox.press('Enter');
  }
}
