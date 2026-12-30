# Green Veil Shop E2E

[![Playwright Tests](https://github.com/paukot/green-veil-shop-e2e/actions/workflows/playwright.yml/badge.svg)](https://github.com/paukot/green-veil-shop-e2e/actions/workflows/playwright.yml)

End-to-end and HTTP tests for [Green Veil](https://greenveil.paulinakot.dev/), a cosmetics shop, written
with [Playwright](https://playwright.dev) and TypeScript.

I built [the shop](https://github.com/paukot/green-veil-shop) in Laravel and Vue, then came back to it as a
tester. This suite found nine bugs in it. All of them are [fixed](#found-and-fixed), and tests now guard against their return.

- **[Latest test report](https://paukot.github.io/green-veil-shop-e2e/)**, published every night
- **[Test strategy](docs/test-strategy.md)**: the risks, what is tested where, and what is left out on purpose

## Quick start

Requires Node.js 20 or newer.

```bash
npm ci
npx playwright install chromium
cp .env.example .env        # optional: BASE_URL defaults to the live site
npm test
```

## Scripts

| Command                   | What it does                                   |
| ------------------------- | ---------------------------------------------- |
| `npm test`                | Run all tests in Chromium                      |
| `npm run test:smoke`      | Run only tests tagged `@smoke`                 |
| `npm run test:api`        | Run only the HTTP-level tests                  |
| `npm run test:write`      | Run the tests that place orders and create accounts |
| `npm run test:headed`     | Run with a visible browser                     |
| `npm run test:ui`         | Open Playwright UI mode                        |
| `npm run codegen`         | Record a test with the code generator          |
| `npm run report`          | Open the last HTML report                      |
| `npm run typecheck`       | Type-check with `tsc`                          |
| `npm run lint`            | Lint with ESLint + `eslint-plugin-playwright`  |

Run the full browser matrix (Firefox, WebKit, mobile Chrome and Safari):

```bash
npx playwright install --with-deps
ALL_BROWSERS=1 npm test
```

Run against a local copy of the shop:

```bash
BASE_URL=https://green-veil-cosmetic-shop.test npm test
```

The not-found page test needs `APP_DEBUG=false` in the shop, because Laravel shows its own error page in debug mode.

## Coverage

| Area          | Spec                                  | What is covered                                                        |
| ------------- | ------------------------------------- | ---------------------------------------------------------------------- |
| Smoke         | `smoke/storefront.spec.ts`            | Homepage, primary navigation, opening a product                        |
| Navigation    | `e2e/navigation.spec.ts`              | Department menus, mobile menu, skip link, footer, order tracking, 404  |
| Homepage      | `e2e/home.spec.ts`                    | Opening banner, featured products, department tiles, carousel, copying an offer code |
| Catalogue     | `e2e/catalogue/*.spec.ts`             | Department links, pagination, sorting, filters, empty results, categories and breadcrumb |
| Search        | `e2e/search.spec.ts`                  | Suggestions, keyboard selection, results, no matches                   |
| Product       | `e2e/product.spec.ts`                 | Details, delivery terms, variants, quantity, tabs, gallery, adding to the bag |
| Bag           | `e2e/bag/*.spec.ts`                   | Dropdown and how it closes, quantities, removal, save for later, free delivery, promotions |
| Wishlist      | `e2e/wishlist.spec.ts`                | Empty state, saving, removing                                          |
| Purchase      | `e2e/purchase.spec.ts`                | Bank transfer order, claiming it by registering, handover to Stripe    |
| Checkout      | `e2e/checkout.spec.ts`                | Guest entry, validation, delivery fees, empty bag                      |
| Accounts      | `e2e/auth/*.spec.ts`, `e2e/account/*.spec.ts` | Sign-in and registration validation, past orders, saved addresses |
| HTTP          | `api/*.spec.ts`                       | Search responses, bag sync validation, CSRF, who can open an order     |
| Accessibility | `e2e/accessibility.spec.ts`           | axe scans of nine pages and the open bag (WCAG 2.1 A and AA, serious and critical) |

## Tags

| Tag             | Meaning                                                                        |
| --------------- | ------------------------------------------------------------------------------ |
| `@smoke`        | The few journeys that must always work                                         |
| `@regression`   | The rest of the read-only tests                                                |
| `@api`          | Talks to the server directly, without a page                                   |
| `@desktop`      | Needs a desktop layout; skipped by the mobile projects                         |
| `@rate-limited` | Sends sign-ups, which the shop limits to five a minute; runs in Chromium only  |
| `@write`        | Places orders or creates accounts; runs only when `RUN_WRITE_TESTS=1` is set, in Chromium only |

Because of that limit, leave sign-ups out when repeating the suite to hunt for flaky tests:

```bash
npx playwright test --repeat-each=3 --grep-invert @rate-limited
```

## Configuration

| Variable          | Default                              | Notes                                          |
| ----------------- | ------------------------------------ | ---------------------------------------------- |
| `BASE_URL`        | `https://greenveil.paulinakot.dev`   | Must be `https`, or `http` on `localhost`      |
| `ALL_BROWSERS`    | unset                                | Set to `1` to add Firefox, WebKit and mobile   |
| `RUN_WRITE_TESTS` | unset                                | Set to `1` to include tests tagged `@write`    |
| `DEMO_CUSTOMER_EMAIL`, `DEMO_CUSTOMER_PASSWORD` | the shop's public demo login | Only needed for a shop seeded differently |

## Project layout

```
tests/smoke/        fast, read-only checks (@smoke)
tests/e2e/          user journeys
tests/api/          HTTP-level checks (@api)
pages/              page objects (extend BasePage)
pages/components/   header, product card, filters, bag dropdown, mobile menu
fixtures/index.ts   custom test fixtures; the single import for specs
test-data/          fixed entry points, offer rules, made-up shoppers
utils/              environment loader, money helpers, CSRF, waiting for server sync
docs/               test strategy
```

## Test design

- **User-facing locators.** Roles, labels and text, no CSS selectors.
- **No brittle data.** The catalogue holds about 10,000 seeded products, so expected prices,
  totals and counts are worked out from the page instead of hard-coded.
- **Arrange through the URL, act through the UI.** Tests deep-link to their starting point and
  only click through the thing they are testing.
- **No fixed sleeps.** Tests wait for what the user would see, or for the request that saves the
  bag on the server.
- **Isolated tests.** Each gets a fresh browser context, runs in parallel, and fails on any
  uncaught JavaScript error.

Pushes and pull requests are **read-only against the live site**. Tests that place orders or create accounts
run nightly, after the demo shop's own reset. The [test strategy](docs/test-strategy.md) explains why.

## Found and fixed

| Bug | What it meant for shoppers | Guarded by | Fix |
| --- | --- | --- | --- |
| Typing a price filter did nothing (`TypeError: value.trim is not a function`) | Shoppers could not filter by price | `catalogue/filters.spec.ts` | [`5d359b8`](https://github.com/paukot/green-veil-shop/commit/5d359b8) |
| Opening the wishlist right after saving a product could show it as empty | Saved products looked lost | `wishlist.spec.ts` | [`645ffeb`](https://github.com/paukot/green-veil-shop/commit/645ffeb) |
| Copying an offer code reported success even when the browser refused | Shoppers pasted the wrong thing at checkout | `home.spec.ts` | [`73bd31b`](https://github.com/paukot/green-veil-shop/commit/73bd31b) |
| Escape did not close a department menu opened by hovering | The menu covered the page for keyboard and zoom users | `navigation.spec.ts` | [`4eab4cf`](https://github.com/paukot/green-veil-shop/commit/4eab4cf) |
| Sign-up showed no message when rate limited | The button seemed broken | Pest: `CustomerAuthTest` | [`cb4939f`](https://github.com/paukot/green-veil-shop/commit/cb4939f) |
| Locked store offers failed colour contrast (WCAG 1.4.3) | Hard to read with low vision | `accessibility.spec.ts` | [`4648dda`](https://github.com/paukot/green-veil-shop/commit/4648dda) |
| The bag's "Estimated total" left out the €4.99 delivery listed above it | The price went up at checkout | `bag/cart.spec.ts` | [`bcb0bf2`](https://github.com/paukot/green-veil-shop/commit/bcb0bf2) |
| The bag preview announced "1 items" | Wrong for screen-reader users | `bag/mini-bag.spec.ts` | [`685e547`](https://github.com/paukot/green-veil-shop/commit/685e547) |
| The not-found page logged `TypeError: Invalid base URL` | JavaScript error on every mistyped address | Pest: `ErrorPageTest` | [`aa42510`](https://github.com/paukot/green-veil-shop/commit/aa42510) |
