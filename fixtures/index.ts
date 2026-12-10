import AxeBuilder from '@axe-core/playwright';
import { test as base, expect } from '@playwright/test';
import { CartPage } from '../pages/cart.page';
import { CategoryPage } from '../pages/category.page';
import { CheckoutPage } from '../pages/checkout.page';
import { BagDrawer } from '../pages/components/bag-drawer';
import { MobileMenu } from '../pages/components/mobile-menu';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';
import { ProductPage } from '../pages/product.page';
import { ProductsPage } from '../pages/products.page';
import { RegisterPage } from '../pages/register.page';
import { WishlistPage } from '../pages/wishlist.page';
import { QUICK_ADD_CATEGORY } from '../test-data/catalogue';

type Fixtures = {
  homePage: HomePage;
  productsPage: ProductsPage;
  categoryPage: CategoryPage;
  productPage: ProductPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  wishlistPage: WishlistPage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  bagDrawer: BagDrawer;
  mobileMenu: MobileMenu;
  /** Requesting this puts one inexpensive product in the bag before the test starts. */
  bagItem: { name: string; price: number };
  /** An accessibility scan of the current page against WCAG 2.1 A and AA. */
  makeAxeBuilder: () => AxeBuilder;
  pageErrorGuard: void;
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
  categoryPage: async ({ page }, use) => {
    await use(new CategoryPage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  wishlistPage: async ({ page }, use) => {
    await use(new WishlistPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  bagDrawer: async ({ page }, use) => {
    await use(new BagDrawer(page));
  },
  mobileMenu: async ({ page }, use) => {
    await use(new MobileMenu(page));
  },

  makeAxeBuilder: async ({ page }, use) => {
    await use(() => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']));
  },

  // Added through the UI, like a shopper would; never by seeding localStorage.
  bagItem: async ({ categoryPage }, use) => {
    await categoryPage.open(QUICK_ADD_CATEGORY, '?sort=price_asc');
    const card = categoryPage.card(0);
    const item = { name: await card.name(), price: await card.currentPrice() };
    await card.addToBag();
    await use(item);
  },

  // Runs for every test: an uncaught JavaScript error fails it, whatever it was checking.
  pageErrorGuard: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await use();
      expect(errors, 'uncaught JavaScript errors on the page').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
