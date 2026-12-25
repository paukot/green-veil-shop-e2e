import AxeBuilder from '@axe-core/playwright';
import { test as base, expect } from '@playwright/test';
import { AddressesPage } from '../pages/addresses.page';
import { CartPage } from '../pages/cart.page';
import { CategoryPage } from '../pages/category.page';
import { CheckoutPage } from '../pages/checkout.page';
import { BagDrawer } from '../pages/components/bag-drawer';
import { MobileMenu } from '../pages/components/mobile-menu';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';
import { OrderConfirmationPage } from '../pages/order-confirmation.page';
import { OrdersPage } from '../pages/orders.page';
import { ProductPage } from '../pages/product.page';
import { ProductsPage } from '../pages/products.page';
import { RegisterPage } from '../pages/register.page';
import { WishlistPage } from '../pages/wishlist.page';
import { QUICK_ADD_CATEGORY } from '../test-data/catalogue';
import { newShopper, type Shopper } from '../test-data/customers';
import { env } from '../utils/env';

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
  orderConfirmationPage: OrderConfirmationPage;
  ordersPage: OrdersPage;
  addressesPage: AddressesPage;
  bagDrawer: BagDrawer;
  mobileMenu: MobileMenu;
  /** Requesting this puts one inexpensive product in the bag before the test starts. */
  bagItem: { name: string; price: number };
  /** A made-up customer, unique to this test. */
  shopper: Shopper;
  /** Requesting this places a guest order by bank transfer and leaves its confirmation page open. Needs @write. */
  placedOrder: { number: string; id: string };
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
  orderConfirmationPage: async ({ page }, use) => {
    await use(new OrderConfirmationPage(page));
  },
  ordersPage: async ({ page }, use) => {
    await use(new OrdersPage(page));
  },
  addressesPage: async ({ page }, use) => {
    await use(new AddressesPage(page));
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

  shopper: async ({}, use) => {
    await use(newShopper());
  },

  placedOrder: async ({ page, bagItem, shopper, checkoutPage, orderConfirmationPage }, use) => {
    await checkoutPage.goto();
    await expect(page, `checkout should open with ${bagItem.name} in the bag`).toHaveURL('/checkout');
    await checkoutPage.fillDetails(shopper);
    await checkoutPage.paymentOption('Direct Bank Transfer').check();
    await checkoutPage.placeOrderButton.click();
    await expect(page).toHaveURL(/\/checkout\/success\?order=/);
    await use({
      number: await orderConfirmationPage.orderNumber.innerText(),
      id: new URL(page.url()).searchParams.get('order') ?? '',
    });
  },

  // Runs for every test: an uncaught JavaScript error fails it, whatever it was checking.
  pageErrorGuard: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => {
        // Only the shop's own errors: the payment test ends on Stripe's page.
        if (page.url().startsWith(env.baseURL)) errors.push(error.message);
      });
      await use();
      expect(errors, 'uncaught JavaScript errors on the page').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
