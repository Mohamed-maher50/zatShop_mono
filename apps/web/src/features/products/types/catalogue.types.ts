import type { CatalogProduct } from "../data/catalog-products";

export type CatalogueSearchParams = Record<
  string,
  string | string[] | undefined
>;
export type CatalogueSort =
  "featured" | "price-low" | "price-high" | "rating" | "name";
export interface CatalogueScope {
  category?: string;
  subcategory?: string;
}
export interface CatalogueFilters {
  q: string;
  category: string;
  subcategory: string;
  sort: CatalogueSort;
  min: string;
  max: string;
}
export interface CatalogueResult {
  products: CatalogProduct[];
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
  filters: CatalogueFilters;
  scope: CatalogueScope;
  categories: { slug: string; name: string }[];
  subcategories: { slug: string; name: string; category: string }[];
}
