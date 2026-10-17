import type { CatalogueResult } from "@/features/products";
import type {
  CatalogCategory,
  CatalogSubcategory,
} from "../data/catalog-categories";

export type CategorySummary = Omit<CatalogCategory, "subcategories"> & {
  productCount: number;
  subcategories: (CatalogSubcategory & { productCount: number })[];
};
export interface CategoryCatalogue {
  category: CategorySummary;
  subcategory?: CatalogSubcategory;
  listing: CatalogueResult;
}
