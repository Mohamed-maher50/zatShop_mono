import type { CollectionProduct } from "./collection-product.types";
import type { SearchQuery } from "../shared/search-query";

export interface SearchCatalogueResult {
  filters: SearchQuery;
  products: CollectionProduct[];
  categories: { slug: string; name: string }[];
  subcategories: { slug: string; name: string; category: string }[];
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
}
