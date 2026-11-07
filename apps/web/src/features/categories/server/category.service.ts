import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { catalogProducts } from "@/features/products";
import { apiClient } from "@/lib";
import { catalogCategories } from "../data/catalog-categories";
import type { CategorySummary } from "../types/category.types";

export const storefrontCategoriesTag = "storefront:categories";

export async function getStorefrontCategoryPage(page: number) {
  "use cache";

  cacheLife("minutes");
  cacheTag(storefrontCategoriesTag);

  const { data, error, response } = await apiClient.GET("/categories", {
    params: { query: { page, limit: 100 } },
  });
  if (!response.ok || error || !data)
    throw new Error("Unable to load storefront categories");
  return {
    categories: data.data ?? [],
    totalPages: data.paginationResult?.numberOfPages ?? 1,
  };
}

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
