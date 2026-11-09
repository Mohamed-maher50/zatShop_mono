import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { catalogProducts } from "@/features/products";
import { apiClient, type paths } from "@/lib";
import { catalogCategories } from "../data/catalog-categories";
import type { CategorySummary } from "../types/category.types";

export const storefrontCategoriesTag = "storefront:categories";

type CategoriesQuery = NonNullable<
  paths["/categories"]["get"]["parameters"]["query"]
>;

export async function getCategories(query: CategoriesQuery) {
  const { data, response } = await apiClient.GET("/categories", {
    params: { query },
  });

  if (!response.ok || !data) {
    throw new Error(`Failed to load categories (${response.status})`);
  }

  return data;
}

export async function getStorefrontCategoryPage(page: number) {
  "use cache";

  cacheLife("minutes");
  cacheTag(storefrontCategoriesTag);

  const data = await getCategories({ page, limit: 100 });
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
