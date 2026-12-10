import type { Locator } from '@playwright/test';

/**
 * Sort and filter controls. The same panel is a sidebar on desktop and a dialog
 * on small screens, so it takes its root. Nothing changes until `apply()`.
 */
export class FiltersPanel {
  readonly sortSelect: Locator;
  readonly minPrice: Locator;
  readonly maxPrice: Locator;
  readonly applyButton: Locator;

  constructor(readonly root: Locator) {
    this.sortSelect = root.getByRole('combobox', { name: 'Sort products' });
    this.minPrice = root.getByRole('spinbutton', { name: 'Minimum price' });
    this.maxPrice = root.getByRole('spinbutton', { name: 'Maximum price' });
    this.applyButton = root.getByRole('button', { name: /apply filters/i });
  }

  /** The button that expands a collapsed filter group such as "Brands". */
  section(name: string): Locator {
    return this.root.getByRole('button', { name, exact: true });
  }

  option(label: string): Locator {
    return this.root.getByRole('checkbox', { name: label, exact: true });
  }

  async apply(): Promise<void> {
    await this.applyButton.click();
  }
}
