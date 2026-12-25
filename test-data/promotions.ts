/** Store offers shown on the bag page. */
export const WELCOME_OFFER = { name: 'Welcome Offer', code: 'WELCOME10', rate: 0.1, minimum: 25 } as const;
export const GLOW_OFFER = { name: 'Glow Discount', code: 'GLOW20', rate: 0.2, minimum: 60 } as const;

/** Orders from this subtotal ship free with standard delivery. */
export const FREE_DELIVERY_THRESHOLD = 50;

export const STANDARD_DELIVERY_FEE = 4.99;
export const EXPRESS_DELIVERY_FEE = 9.99;
