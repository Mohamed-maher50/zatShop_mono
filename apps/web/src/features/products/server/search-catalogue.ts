import "server-only";

import { getLocale } from "next-intl/server";
import { getCategories } from "@/features/categories/server";
import { getSubcategories } from "@/features/subcategories/server";
import type { SearchQuery } from "../shared/search-query";
import type { SearchCatalogueResult } from "../types/search-catalogue.types";
import { getProducts } from "./products.queries";

const PAGE_SIZE = 12;

function validPrice(value: string): number | undefined {
  if (!value.trim()) return undefined;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : undefined;
}

export async function getSearchCatalogue(
  filters: SearchQuery,
): Promise<SearchCatalogueResult> {
  const min = validPrice(filters.min);
  const max = validPrice(filters.max);
  const [locale, firstCategories, firstSubcategories, productPage] =
    await Promise.all([
      getLocale(),
      getCategories({ limit: 100, page: 1 }),
      getSubcategories({ limit: 100, page: 1 }),
      getProducts({
        page: Math.max(1, filters.page),
        limit: PAGE_SIZE,
        keyword: filters.q.trim().slice(0, 160) || undefined,
        categorySlug: filters.category || undefined,
        subcategorySlug: filters.subcategory || undefined,
        "price[gte]": min,
        "price[lte]": max,
        sort:
          filters.sort === "price-low"
            ? "price"
            : filters.sort === "price-high"
              ? "-price"
              : filters.sort === "rating"
                ? "-ratingsAverage"
                : filters.sort === "name"
                  ? "title"
                  : "-createdAt",
      }),
    ]);

  const [categoryPages, subcategoryPages] = await Promise.all([
    Promise.all(
      Array.from(
        {
          length: Math.max(
            0,
            (firstCategories.paginationResult?.numberOfPages ?? 1) - 1,
          ),
        },
        (_, index) => getCategories({ limit: 100, page: index + 2 }),
      ),
    ),
    Promise.all(
      Array.from(
        {
          length: Math.max(
            0,
            (firstSubcategories.paginationResult?.numberOfPages ?? 1) - 1,
          ),
        },
        (_, index) => getSubcategories({ limit: 100, page: index + 2 }),
      ),
    ),
  ]);
  const categoryRecords = [firstCategories, ...categoryPages].flatMap(
    (page) => page.data ?? [],
  );
  const categories = categoryRecords.flatMap((category) =>
    category.slug ? [{ slug: category.slug, name: category.name }] : [],
  );
  const categoryById = new Map(
    categoryRecords.flatMap((category) =>
      category._id && category.slug
        ? [[category._id, category.slug] as const]
        : [],
    ),
  );
  const subcategories = [firstSubcategories, ...subcategoryPages]
    .flatMap((page) => page.data ?? [])
    .flatMap((subcategory) =>
      subcategory.slug
        ? [
            {
              slug: subcategory.slug,
              name: subcategory.name,
              category:
                typeof subcategory.category === "string"
                  ? (categoryById.get(subcategory.category) ?? "")
                  : (subcategory.category.slug ?? ""),
            },
          ]
        : [],
    );

  const formatter = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    style: "currency",
    currency: "EGP",
  });
  const products = (productPage.data ?? []).flatMap((product) =>
    product._id
      ? [
          {
            id: product._id,
            imageSrc: product.imageCover.url,
            imageAlt: product.title,
            name: product.title,
            amount: product.priceAfterDiscount ?? product.price,
            price: formatter.format(
              product.priceAfterDiscount ?? product.price,
            ),
            rating: product.ratingsAverage ?? 0,
            reviewCount: product.ratingsQuantity ?? 0,
          },
        ]
      : [],
  );

  return {
    filters,
    products,
    categories,
    subcategories,
    total: productPage.results ?? products.length,
    page: productPage.paginationResult?.currentPage ?? 1,
    totalPages: productPage.paginationResult?.numberOfPages ?? 1,
    pageSize: PAGE_SIZE,
  };
}
