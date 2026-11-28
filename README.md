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

## Configuration

| Variable      | Default                              | Notes                                          |
| ------------- | ------------------------------------ | ---------------------------------------------- |
| `BASE_URL`    | `https://greenveil.paulinakot.dev`   | Must be `https`, or `http` on `localhost`      |
| `ALL_BROWSERS`| unset                                | Set to `1` to add Firefox, WebKit and mobile   |

## Project layout

```
tests/smoke/        fast, read-only checks (@smoke)
tests/e2e/          user journeys
pages/              page objects (extend BasePage)
fixtures/index.ts   custom test fixtures; the single import for specs
utils/env.ts        typed, validated environment loader
```

## Principles

- **Read-only against the live site.** Tests never place orders or touch the admin area.
  Anything that changes state must be tagged `@write` and is excluded from the default run.
- **User-facing locators.** Prefer `getByRole`, `getByLabel` and `getByText` over CSS selectors.
- **Web-first assertions** that auto-wait. No fixed sleeps.
- **Isolated tests.** Each test gets a fresh browser context and can run in parallel.
- Failures keep a trace, screenshot and video for debugging.
