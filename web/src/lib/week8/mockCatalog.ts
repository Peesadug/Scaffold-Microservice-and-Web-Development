export type MockProduct = {
  id: string;
  name: string;
  priceSatang: number;
};

export const mockCatalog: MockProduct[] = [
  {
    id: 'notebook',
    name: 'สมุด',
    priceSatang: 12900
  }
];

export function findProduct(productId: string) {
  return mockCatalog.find((product) => product.id === productId);
}
