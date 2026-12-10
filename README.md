# Green Veil Shop E2E

End-to-end tests for the [Green Veil cosmetics storefront](https://greenveil.paulinakot.dev/),
written with [Playwright](https://playwright.dev) and TypeScript.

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

## Coverage

| Area          | Spec                                  | What is covered                                                        |
| ------------- | ------------------------------------- | ---------------------------------------------------------------------- |
| Smoke         | `smoke/storefront.spec.ts`            | Homepage, primary navigation, opening a product                        |
| Navigation    | `e2e/navigation.spec.ts`              | Department menus, mobile menu, skip link, footer, 404                  |
| Homepage      | `e2e/home.spec.ts`                    | Carousel, department tiles, copying an offer code, bestsellers         |
| Catalogue     | `e2e/catalogue/*.spec.ts`             | Pagination, sorting, filters, empty results, categories and breadcrumb |
| Search        | `e2e/search.spec.ts`                  | Suggestions, keyboard selection, results, no matches                   |
| Product       | `e2e/product.spec.ts`                 | Details, variants, quantity, tabs, gallery, adding to the bag          |
| Bag           | `e2e/bag/*.spec.ts`                   | Drawer, quantities, removal, save for later, free delivery, promotions |
| Wishlist      | `e2e/wishlist.spec.ts`                | Empty state, saving, removing                                          |
| Checkout      | `e2e/checkout.spec.ts`                | Guest entry, validation, delivery fees, empty bag                      |
| Accounts      | `e2e/auth/*.spec.ts`                  | Sign-in and registration validation                                    |
| Accessibility | `e2e/accessibility.spec.ts`           | axe scans of seven pages (WCAG 2.1 A and AA, serious and critical)     |

## Tags

| Tag             | Meaning                                                                        |
| --------------- | ------------------------------------------------------------------------------ |
| `@smoke`        | The few journeys that must always work                                         |
| `@regression`   | Everything else                                                                |
| `@desktop`      | Needs a desktop layout; skipped by the mobile projects                         |
| `@rate-limited` | Sends sign-ups, which the shop limits to five a minute; runs in Chromium only  |
| `@write`        | Creates data on the server; never runs unless `RUN_WRITE_TESTS=1` is set       |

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

## Project layout

```
tests/smoke/        fast, read-only checks (@smoke)
tests/e2e/          user journeys
pages/              page objects (extend BasePage)
pages/components/   header, product card, filters, bag drawer, mobile menu
fixtures/index.ts   custom test fixtures; the single import for specs
test-data/          the few fixed entry points the tests rely on
utils/              environment loader, money helpers, waiting for server sync
```

## Test design

- **User-facing locators.** Roles, labels and text, no CSS selectors.
- **No brittle data.** The catalogue holds about 10,000 seeded products, so expected prices,
  totals and counts are worked out from the page instead of hard-coded.
- **Arrange through the URL, act through the UI.** Tests deep-link to their starting point and
  only click through the thing they are testing.
- **No fixed sleeps.** Tests wait for what the user would see, or for the request that saves the
  bag or wishlist on the server.
- **Isolated tests.** Each gets a fresh browser context, runs in parallel, and fails on any
  uncaught JavaScript error.

The suite is **read-only against the live site**: it never places orders, creates accounts or
touches the admin area.

## Known issues found

| Area          | Issue                                                                                   | Effect on the suite                          |
| ------------- | --------------------------------------------------------------------------------------- | -------------------------------------------- |
| Catalogue     | The price filter does nothing after typing a price (`TypeError: value.trim is not a function`) | Test marked `test.fail` until fixed   |
| Wishlist      | Opening the wishlist right after saving a product can show it as empty                  | Tests wait for the save to reach the server  |
| Accessibility | Locked store offers on the bag page fail colour contrast                                | `color-contrast` disabled for that page only |
| Homepage      | Copying an offer code reports success even when the browser refuses clipboard access    | Test stands in for the clipboard             |
| Navigation    | Escape does not close a department menu while the pointer rests on its button           | Tested with the keyboard                     |
| Registration  | When rate limited, the form shows no message                                            | Sign-up tests run in one browser             |
| Bag           | The bag drawer says "1 items"                                                           | Not asserted                                 |
| Bag           | "Estimated total" leaves out the €4.99 delivery fee                                     | Not asserted                                 |
| 404 page      | Logs `TypeError: Failed to construct 'URL': Invalid base URL`                           | Not asserted                                 |
