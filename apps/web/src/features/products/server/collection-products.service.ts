import "server-only";

import { apiClient } from "@/lib";

import type { CollectionProduct } from "../types/collection-product.types";

export interface CollectionProductsQuery {
  categorySlugs?: readonly string[];
  limit: number;
  locale?: string;
  page?: number;
  sort?: "-createdAt" | "-ratingsQuantity";
}

function getPriceFormatter(locale: string) {
  return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    style: "currency",
    currency: "EGP",
  });
}

async function findCategoryIds(slugs: readonly string[]) {
  const wanted = new Set(slugs);
  const ids: string[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages && wanted.size > 0) {
    const { data, error } = await apiClient.GET("/categories", {
      params: { query: { page, limit: 100 } },
    });
    if (error || !data) throw new Error("Unable to load categories");

    for (const category of data.data ?? []) {
      if (category.slug && category._id && wanted.delete(category.slug)) {
        ids.push(category._id);
      }
    }
    totalPages = data.paginationResult?.numberOfPages ?? 1;
    page += 1;
  }

  return ids;
}

export async function getCollectionProducts({
  categorySlugs = [],
  limit,
  locale = "en",
  page = 1,
  sort = "-createdAt",
}: CollectionProductsQuery): Promise<CollectionProduct[]> {
  const priceFormatter = getPriceFormatter(locale);
  const slugs = [
    ...new Set(categorySlugs.map((slug) => slug.trim().toLowerCase())),
  ].filter(Boolean);
  const boundedLimit = Number.isFinite(limit)
    ? Math.min(24, Math.max(1, Math.trunc(limit)))
    : 8;
  const boundedPage = Number.isFinite(page)
    ? Math.min(100, Math.max(1, Math.trunc(page)))
    : 1;
  const categoryIds = await findCategoryIds(slugs);
  if (slugs.length > 0 && categoryIds.length === 0) return [];

  const lists = await Promise.all(
    (categoryIds.length > 0 ? categoryIds : [undefined]).map(
      async (category) => {
        const { data, error } = await apiClient.GET("/products", {
          params: {
            query: { category, limit: boundedLimit, page: boundedPage, sort },
          },
        });
        if (error || !data)
          throw new Error("Unable to load collection products");
        return data.data ?? [];
      },
    ),
  );

  return lists
    .flat()
    .sort((a, b) =>
      sort === "-ratingsQuantity"
        ? (b.ratingsQuantity ?? 0) - (a.ratingsQuantity ?? 0)
        : new Date(b.createdAt ?? 0).getTime() -
          new Date(a.createdAt ?? 0).getTime(),
    )
    .slice(0, boundedLimit)
    .map((product) => ({
      id: product._id ?? product.slug,
      imageSrc: product.imageCover.url,
      imageAlt: product.title,
      name: product.title,
      amount: product.priceAfterDiscount ?? product.price,
      price: priceFormatter.format(product.priceAfterDiscount ?? product.price),
      rating: product.ratingsAverage ?? 0,
      reviewCount: product.ratingsQuantity ?? 0,
      category:
        typeof product.category === "string"
          ? undefined
          : product.category.name,
    }));
}
