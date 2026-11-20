import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { getProducts } from "@/features/products/server";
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

export async function listCategories(): Promise<CategorySummary[]> {
  "use cache";

  cacheLife("minutes");
  cacheTag(storefrontCategoriesTag);

  const firstPage = await getCategories({ page: 1, limit: 100 });
  const pageCount = firstPage.paginationResult?.numberOfPages ?? 1;
  const otherPages = await Promise.all(
    Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) =>
      getCategories({ page: index + 2, limit: 100 }),
    ),
  );
  const categories = [firstPage, ...otherPages]
    .flatMap((page) => page.data ?? [])
    .flatMap((category) =>
      category.slug ? [{ ...category, slug: category.slug }] : [],
    );

  return Promise.all(
    categories.map(async (category) => {
      const slug = category.slug;
      const curated = catalogCategories.find((item) => item.slug === slug);
      const products = await getProducts({
        categorySlug: slug,
        page: 1,
        limit: 1,
      });

      return {
        slug,
        name: category.name,
        image: category.image ?? curated?.image ?? "/placeholder.jpg",
        description: curated?.description ?? "",
        detail: curated?.detail ?? category.name,
        subcategories: [],
        productCount: products.results ?? products.data?.length ?? 0,
      } satisfies CategorySummary;
    }),
  );
}
