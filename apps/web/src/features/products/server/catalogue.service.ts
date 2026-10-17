import "server-only";

import { catalogProducts } from "../data/catalog-products";
import { filterCatalogue } from "../shared/filter-catalogue";
import type {
  CatalogueScope,
  CatalogueSearchParams,
} from "../types/catalogue.types";

export function searchProducts(
  params: CatalogueSearchParams,
  scope: CatalogueScope = {},
) {
  return filterCatalogue(catalogProducts, params, scope);
}
