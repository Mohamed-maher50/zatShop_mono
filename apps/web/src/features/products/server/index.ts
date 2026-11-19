import "server-only";

export { searchProducts } from "./catalogue.service";
export { getProductById, getProducts } from "./products.queries";
export type { ProductsQuery } from "./products.queries";
export { RelatedProducts } from "./related-products";
