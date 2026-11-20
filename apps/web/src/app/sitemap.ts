import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { routing } from "@/i18n/routing";
import { getProducts } from "@/features/products/server";
import { getSiteOrigin } from "./site-origin";

const publicPaths = [
  "",
  "/about",
  "/categories",
  "/contact",
  "/products",
  "/search",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const origin = getSiteOrigin();
  const productIds: string[] = [];

  try {
    const firstPage = await getProducts({ page: 1, limit: 100 });
    productIds.push(
      ...(firstPage.data ?? []).flatMap((product) =>
        product._id ? [product._id] : [],
      ),
    );
    const pageCount = firstPage.paginationResult?.numberOfPages ?? 1;
    for (let page = 2; page <= pageCount; page += 1) {
      const result = await getProducts({ page, limit: 100 });
      productIds.push(
        ...(result.data ?? []).flatMap((product) =>
          product._id ? [product._id] : [],
        ),
      );
    }
  } catch (error) {
    console.error("Unable to include product pages in sitemap", error);
  }

  return [...publicPaths, ...productIds.map((id) => `/products/${id}`)].flatMap(
    (path) => {
      const languages = Object.fromEntries(
        routing.locales.map((locale) => [locale, `${origin}/${locale}${path}`]),
      );
      return routing.locales.map((locale) => ({
        url: `${origin}/${locale}${path}`,
        alternates: { languages },
      }));
    },
  );
}
