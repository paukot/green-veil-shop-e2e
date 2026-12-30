/** The shop departments linked from both the header and the footer. */
export const DEPARTMENT_LINKS = [
  { name: 'All products', href: '/products' },
  { name: 'Perfumes', href: '/categories/perfumes' },
  { name: 'Makeup', href: '/categories/makeup' },
  { name: 'Hair Care', href: '/categories/hair' },
  { name: 'Skincare', href: '/categories/skincare' },
  { name: 'Body', href: '/categories/body-care' },
  { name: 'Men', href: '/categories/men' },
] as const;

export const CUSTOMER_CARE_LINKS = [
  { name: 'Track order', href: '/account/orders' },
  { name: 'Shopping bag', href: '/cart' },
  { name: 'Wishlist', href: '/favourites' },
  { name: 'Sign in', href: '/login' },
] as const;
