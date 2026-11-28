import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/home.page';
import { ProductsPage } from '../pages/products.page';

type Fixtures = {
  homePage: HomePage;
  productsPage: ProductsPage;
};

/**
 * Single import for every spec:
 *   import { test, expect } from '../../fixtures';
 * Page objects are created per test, so tests stay isolated and parallel-safe.
 */
export const test = base.extend<Fixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  productsPage: async ({ page }, use) => {
    await use(new ProductsPage(page));
  },
});

export { expect };
