import { test, expect } from '../../fixtures';
import { CUSTOMER_CARE_LINKS, DEPARTMENT_LINKS } from '../../test-data/navigation';
import { PARENT_CATEGORY, SUBCATEGORY } from '../../test-data/catalogue';

test.describe('Header navigation', { tag: ['@regression', '@desktop'] }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('primary navigation links to every department', async ({ homePage }) => {
    for (const { name, href } of DEPARTMENT_LINKS) {
      await expect(homePage.header.primaryNav.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
    }
  });

  test('department menu opens from the keyboard and closes with Escape', async ({ page, homePage }) => {
    const button = homePage.header.departmentMenuButton(PARENT_CATEGORY.name);
    const menu = homePage.header.departmentMenu(PARENT_CATEGORY.name);

    await button.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(menu.getByRole('link', { name: `Shop all ${PARENT_CATEGORY.name}` })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeHidden();
  });

  test('Escape closes a department menu opened by hovering, until the pointer returns', async ({ page, homePage }) => {
    const button = homePage.header.departmentMenuButton(PARENT_CATEGORY.name);
    const menu = homePage.header.departmentMenu(PARENT_CATEGORY.name);

    await button.hover();
    await expect(menu).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();

    await homePage.header.homeLink.hover();
    await button.hover();
    await expect(menu).toBeVisible();
  });

  test('choosing a subcategory from the department menu opens it', async ({ page, homePage }) => {
    await homePage.header.departmentMenuButton(PARENT_CATEGORY.name).click();
    await homePage.header
      .departmentMenu(PARENT_CATEGORY.name)
      .getByRole('link', { name: SUBCATEGORY.name, exact: true })
      .click();

    await expect(page).toHaveURL(`/categories/${SUBCATEGORY.slug}`);
    await expect(page.getByRole('heading', { level: 1, name: SUBCATEGORY.name })).toBeVisible();
  });
});

test.describe('Mobile navigation', { tag: '@regression' }, () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('mobile menu opens as a dialog and navigates to a department', async ({ page, homePage, mobileMenu }) => {
    await homePage.goto();

    await test.step('open and close the menu', async () => {
      await homePage.header.menuButton.click();
      await expect(mobileMenu.nav).toBeVisible();
      await mobileMenu.closeButton.click();
      await expect(mobileMenu.dialog).toBeHidden();
    });

    await test.step('go to a department from the menu', async () => {
      await homePage.header.menuButton.click();
      await mobileMenu.nav.getByRole('link', { name: 'Skincare', exact: true }).click();
      await expect(page).toHaveURL('/categories/skincare');
      await expect(mobileMenu.dialog).toBeHidden();
    });
  });
});

test.describe('Site-wide layout', { tag: '@regression' }, () => {
  test('skip link moves keyboard focus to the main content', async ({ page, loginPage }) => {
    // Not the homepage: it loads its products late, and that update drops the #hash from the address.
    await loginPage.goto();
    const skipLink = page.getByRole('link', { name: 'Skip to main content' });

    // A Tab pressed before the page has rendered would focus nothing.
    await expect(skipLink).toBeAttached();
    await page.keyboard.press('Tab');
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/login#main-content');
    await expect(page.getByRole('main')).toBeFocused();
  });

  test('footer links to the shop departments and customer care', async ({ homePage }) => {
    await homePage.goto();

    for (const { name, href } of [...DEPARTMENT_LINKS, ...CUSTOMER_CARE_LINKS]) {
      await expect(homePage.footerNav.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
    }
  });

  test('tracking an order asks a guest to sign in first', async ({ page, homePage, loginPage }) => {
    await homePage.goto();

    await homePage.footerNav.getByRole('link', { name: 'Track order' }).click();

    await expect(page).toHaveURL('/login');
    await expect(loginPage.submitButton).toBeVisible();
  });

  test('an unknown address shows the not-found page with a way back', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Page Not Found' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Browse products' })).toBeVisible();

    await page.getByRole('link', { name: 'Back to home' }).click();
    await expect(page).toHaveURL('/');
  });
});
