import type { Locator, Page } from '@playwright/test';
import { parseEuro } from '../utils/money';
import { BasePage } from './base.page';
import { FiltersPanel } from './components/filters-panel';
import { CARD_PRICE, ProductCard } from './components/product-card';

/** Anything that lists products: the full catalogue, search results and categories. */
export abstract class CatalogPage extends BasePage {
  readonly heading: Locator;
  readonly resultCount: Locator;
  readonly productCards: Locator;
  /** Desktop sidebar. */
  readonly filters: FiltersPanel;
  /** Small-screen dialog, opened with `filterSortButton`. */
  readonly filtersDialog: FiltersPanel;
  readonly filterSortButton: Locator;
  readonly pagination: Locator;
  readonly nextPageLink: Locator;
  readonly emptyHeading: Locator;
  readonly resetFiltersLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1 });
    this.resultCount = page.getByRole('status', { name: 'Result count' });
    // Each card is an <article> inside the list.
    this.productCards = page.getByRole('list', { name: 'Products' }).getByRole('article');
    this.filters = new FiltersPanel(page.getByRole('complementary', { name: 'Filters' }));
    this.filtersDialog = new FiltersPanel(page.getByRole('dialog', { name: 'Filter & sort' }));
    this.filterSortButton = page.getByRole('button', { name: /filter & sort/i });
    this.pagination = page.getByRole('navigation', { name: 'Pagination' });
    this.nextPageLink = this.pagination.getByRole('link', { name: 'Next page' });
    this.emptyHeading = page.getByRole('heading', { name: 'No matching products' });
    this.resetFiltersLink = page.getByRole('link', { name: 'Reset filters' });
  }

  card(index: number): ProductCard {
    return new ProductCard(this.productCards.nth(index));
  }

  pageLink(number: number): Locator {
    return this.pagination.getByRole('link', { name: `Page ${number}`, exact: true });
  }

  /** The removable chip for an applied filter, e.g. "Brand: CeraVe". */
  filterChip(label: string): Locator {
    return this.page.getByRole('button', { name: `Remove filter ${label}`, exact: true });
  }

  /** Total matches across all pages, parsed from "834 products". */
  async totalResults(): Promise<number> {
    const text = await this.resultCount.innerText();
    return Number(text.replace(/\D/g, ''));
  }

  /** Current (not crossed-out) price of every card on this page. */
  async currentPrices(): Promise<number[]> {
    const prices = this.productCards.getByRole('paragraph').filter({ hasText: CARD_PRICE });
    return (await prices.allInnerTexts()).map(parseEuro);
  }
}
