import type { Locator, Page } from '@playwright/test';
import type { Shopper } from '../test-data/customers';
import { BasePage } from './base.page';

export class AddressesPage extends BasePage {
  protected readonly path = '/account/addresses';

  readonly emptyHeading: Locator;
  readonly addButton: Locator;
  readonly addDialog: Locator;
  readonly removeDialog: Locator;
  readonly addresses: Locator;

  constructor(page: Page) {
    super(page);
    this.emptyHeading = page.getByRole('heading', { name: 'No saved addresses' });
    this.addButton = page.getByRole('button', { name: 'Add address', exact: true });
    this.addDialog = page.getByRole('dialog', { name: 'Add New Shipping Address' });
    this.removeDialog = page.getByRole('alertdialog', { name: 'Remove this address?' });
    this.addresses = page.getByRole('list', { name: 'Saved addresses' }).getByRole('listitem');
  }

  address(recipient: string): Locator {
    return this.addresses.and(this.page.getByRole('listitem', { name: recipient, exact: true }));
  }

  async add({ name, address }: Shopper): Promise<void> {
    await this.addButton.click();
    const field = (label: string | RegExp) => this.addDialog.getByRole('textbox', { name: label });
    await this.addDialog.getByRole('button', { name: 'Home', exact: true }).click();
    await field('Recipient').fill(name);
    await field('Address Line 1').fill(address.line1);
    await field('City').fill(address.city);
    await field(/^postal code/i).fill(address.postalCode);
    await this.addDialog.getByRole('button', { name: 'Save address' }).click();
  }

  async remove(recipient: string): Promise<void> {
    await this.address(recipient).getByRole('button', { name: /^remove/i }).click();
    await this.removeDialog.getByRole('button', { name: 'Remove address' }).click();
  }
}
