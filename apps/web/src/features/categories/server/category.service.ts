import "server-only";

import { catalogProducts } from "@/features/products";
import type { CatalogueSearchParams } from "@/features/products";
import { searchProducts } from "@/features/products/server";
import { getCategories } from "@/lib/tanstask.lib";
import { catalogCategories } from "../data/catalog-categories";
import type {
  CategoryCatalogue,
  CategorySummary,
} from "../types/category.types";

export function listCategories(): CategorySummary[] {
  return catalogCategories.map((category) => ({
    ...category,
    productCount: catalogProducts.filter(
      (product) => product.categorySlug === category.slug,
    ).length,
    subcategories: category.subcategories.map((subcategory) => ({
      ...subcategory,
      productCount: catalogProducts.filter(
        (product) =>
          product.categorySlug === category.slug &&
          product.subcategorySlug === subcategory.slug,
      ).length,
    })),
  }));
}

export async function listApiCategories(page: number, limit: number) {
  return getCategories(page, limit);
}

export function getCategory(slug: string) {
  return listCategories().find((category) => category.slug === slug);
}

export function getCategoryCatalogue(
  slug: string,
  params: CatalogueSearchParams,
  subcategorySlug?: string,
): CategoryCatalogue | undefined {
  const category = getCategory(slug);
  if (!category) return;
  const subcategory = subcategorySlug
    ? category.subcategories.find((item) => item.slug === subcategorySlug)
    : undefined;
  if (subcategorySlug && !subcategory) return;
  return {
    category,
    subcategory,
    listing: searchProducts(params, {
      category: category.slug,
      subcategory: subcategory?.slug,
    }),
  };
}
