import { randomUUID } from 'node:crypto';

export type Shopper = {
  name: string;
  email: string;
  password: string;
  address: { line1: string; city: string; postalCode: string };
};

/**
 * A made-up shopper, different on every call: the live demo is shared, so nothing may depend
 * on what an earlier run left behind. example.com is reserved and never receives mail.
 */
export function newShopper(): Shopper {
  const id = randomUUID();
  return {
    name: `E2E Shopper ${id.slice(0, 8)}`,
    email: `e2e-${id}@example.com`,
    password: `Pw-${randomUUID()}`,
    address: { line1: '10 Botanical Way', city: 'Galway', postalCode: 'H91 AB12' },
  };
}
