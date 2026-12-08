export const PRODUCTS = {
  aurora: { id: "aurora", name: "Buquê Aurora", price: 89.9 },
  silvestre: { id: "silvestre", name: "Buquê Silvestre", price: 119.9 },
  inesperado: { id: "inesperado", name: "Buquê Inesperado", price: 149.9 },
} as const;

export type ProductId = keyof typeof PRODUCTS;
export function getProduct(id: unknown) {
  if (typeof id !== "string" || !Object.hasOwn(PRODUCTS, id)) return null;
  return PRODUCTS[id as ProductId];
}
