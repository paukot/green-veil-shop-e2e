# Test strategy

What this suite checks, what it leaves to other tests, and why.

## The product and its risks

Green Veil is a demo cosmetics shop: Laravel 13, Vue 3 through Inertia, Stripe in test mode. Shoppers
can buy as a guest. The bag and wishlist live in the browser and are copied to the server in the background.

| Risk | Why it matters | Where it is covered |
| --- | --- | --- |
| A shopper cannot complete a purchase | The one thing a shop must do | Browser: bag, checkout, bank transfer order, handover to Stripe |
| The price shown is not the price charged | Trust and money | Browser: totals recalculated from the page. Pest: rounding, VAT, discounts |
| Bag or wishlist changes get lost | The browser and server copies can disagree | Browser: open the page straight after a change. HTTP: invalid bag contents |
| Someone sees another shopper's order | Personal data | HTTP: same link, two sessions. Pest: order policy |
| Shoppers cannot find products | 10,000 products are useless without search and filters | Browser: search, filters, sorting. HTTP: search responses |
| Keyboard or screen-reader users are locked out | Legal duty, and lost customers | Browser: axe scans, keyboard journeys, locators based on roles |

## Which level tests what

The shop repository has more than 600 [Pest](https://pestphp.com) tests of its own. This suite does not
repeat them. The rule: **test each rule at the lowest level that can prove it, and use the browser
for what only a browser can show.**

| Level | Answers | Examples |
| --- | --- | --- |
| Pest, in the shop | Is the business rule right? | VAT per country, stock locking, Stripe webhooks, rate limits |
| HTTP, `tests/api` | Does the server protect itself when the page is bypassed? | CSRF, access rules, invalid quantities |
| Browser, `tests/e2e` | Can a person get the job done? | Buying, filtering, keyboard use, bag and server staying in step |

## Testing on a live demo

The suite runs against the public site, which is shared with visitors, so:

- Pushes and pull requests run **read-only** tests. They fill a bag, but never place an order.
- Tests that create data are tagged `@write` and run nightly or by hand. The shop clears its
  visitors' orders and accounts at 03:30 UTC; the run starts at 04:30.
- Every `@write` test invents its own shopper, so it does not depend on what other runs or visitors left behind.
- Sign-ups are limited to five a minute per IP address. Tests that use one are tagged `@rate-limited` and run in one browser.

The trade-off is that a failure can come from the network or a deploy rather than a bug. CI retries twice
and keeps a trace, and a test that passes only on retry is reported as flaky, not hidden.

## Left out on purpose

| Not tested here | Reason |
| --- | --- |
| Stripe's payment form | It belongs to Stripe and changes without notice. The test stops when the shopper reaches it; Pest covers the webhooks |
| Admin panel | Built on Filament, with its rules covered in Pest. A public demo is a poor place to edit settings |
| Rate limits | Tripping them on purpose would block other visitors behind the same address |
| Visual comparison | The seeded catalogue changes, so screenshots would fail for the wrong reasons |
| Load | Unfair to a small live server |

## Next steps I would take

1. Run the suite against a throwaway copy of the shop on every shop pull request, so bugs are caught before a deploy.
2. Record response times for search and filters, and alert on trends.
