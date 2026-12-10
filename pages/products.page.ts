import { CatalogPage } from './catalog.page';

export class ProductsPage extends CatalogPage {
  protected readonly path = '/products';

  /** Opens the first product on the page and returns its name. */
  async openFirstProduct(): Promise<string> {
    const card = this.card(0);
    const name = await card.name();
    await card.open();
    return name;
  }
}
