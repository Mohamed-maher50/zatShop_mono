import type { CatalogueResult } from "@/features/products";
import { components } from "@/lib";
import type {
  CatalogCategory,
  CatalogSubcategory,
} from "../data/catalog-categories";

export type CategorySummary = Omit<CatalogCategory, "subcategories"> & {
  productCount: number;
  subcategories: (CatalogSubcategory & { productCount: number })[];
};
export type Category = components["schemas"]["Category"];
export interface CategoryCatalogue {
  category: CategorySummary;
  subcategory?: CatalogSubcategory;
  listing: CatalogueResult;
}
