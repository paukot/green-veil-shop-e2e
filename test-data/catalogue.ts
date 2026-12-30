/**
 * The few fixed entry points into a catalogue of ~10k seeded products.
 * Everything else (counts, prices, names) is read from the page at run time.
 */

/** The cheapest products here come in one variant, so they can be added to the bag from the listing. */
export const QUICK_ADD_CATEGORY = 'cleansing-balms';

/** Has a "Shade" selector whose options differ in price, a five-image gallery and a sale price. */
export const MULTI_VARIANT_PRODUCT = {
  slug: 'maybelline-new-york-lash-sensational-sky-high',
  brand: { name: 'Maybelline New York', slug: 'maybelline-new-york' },
  /** The third shade: not the default one, and priced differently from it. */
  otherShade: '03 Burgundy Haze',
} as const;

/** A brand with more than a hundred products, so filtering by it leaves a full page of results. */
export const BRAND = { name: 'CeraVe', slug: 'cerave' } as const;

export const PARENT_CATEGORY = { slug: 'makeup', name: 'Makeup' } as const;
export const SUBCATEGORY = { slug: 'lipsticks', name: 'Lipsticks' } as const;

/** Matches both a collection and many products in the search suggestions. */
export const SEARCH_TERM = 'lipstick';
export const NO_MATCH_TERM = 'zzqxnomatch';
