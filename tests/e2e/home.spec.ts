import { test, expect } from '../../fixtures';
import { WELCOME_OFFER } from '../../test-data/promotions';

test.describe('Homepage', { tag: '@regression' }, () => {
  test('hero carousel can be paused and moved between slides', async ({ homePage }) => {
    await homePage.goto();
    const { hero } = homePage;

    // Pause first so autoplay cannot change the slide under the assertions.
    await hero.getByRole('button', { name: 'Pause slideshow' }).click();
    await expect(hero.getByRole('button', { name: 'Play slideshow' })).toBeVisible();

    await hero.getByRole('button', { name: 'Show slide 3' }).click();
    await expect(homePage.slide(3)).toBeVisible();

    await hero.getByRole('button', { name: 'Next slide' }).click();
    await expect(homePage.slide(4)).toBeVisible();
  });

  test('a department tile opens its category page', async ({ page, homePage }) => {
    await homePage.goto();

    await homePage.departments.getByRole('link', { name: 'Skincare', exact: true }).click();

    await expect(page).toHaveURL('/categories/skincare');
    await expect(page.getByRole('heading', { level: 1, name: 'Skincare' })).toBeVisible();
  });

  test('an offer code can be copied from the homepage', async ({ page, homePage }) => {
    // Stand in for the system clipboard: headless browsers deny access to it, and
    // what matters here is which text the shop asks the browser to copy.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text: string) => {
            document.documentElement.dataset.copied = text;
          },
        },
      });
    });
    await homePage.goto();

    await homePage.offers.getByRole('button', { name: `Copy code ${WELCOME_OFFER.code}` }).click();

    await expect(page.getByRole('status').filter({ hasText: `Code ${WELCOME_OFFER.code} copied` })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.dataset.copied)).toBe(WELCOME_OFFER.code);
  });

  test('a refused clipboard is reported instead of claiming the code was copied', async ({ page, homePage }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: () => Promise.reject(new DOMException('Write permission denied.', 'NotAllowedError')) },
      });
    });
    await homePage.goto();

    await homePage.offers.getByRole('button', { name: `Copy code ${WELCOME_OFFER.code}` }).click();

    await expect(page.getByRole('status', { name: 'Copy status' })).toHaveText(`Could not copy code ${WELCOME_OFFER.code}`);
  });

  test('bestsellers load when scrolled into view', async ({ homePage }) => {
    await homePage.goto();

    await homePage.bestsellersHeading.scrollIntoViewIfNeeded();

    await expect(homePage.bestsellers.getByRole('article')).not.toHaveCount(0);
    await expect(homePage.bestsellers.getByRole('article').nth(0).getByRole('heading').getByRole('link')).toHaveAttribute(
      'href',
      /\/products\/.+/,
    );
  });
});
