import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { routing } from "@/i18n/routing";
import { getProducts } from "@/features/products/server";
import { getSiteOrigin } from "./site-origin";

const translatedPaths = ["", "/products"];
const singleLanguagePaths = [
  { path: "/about", locale: "ar" },
  { path: "/categories", locale: "en" },
] as const;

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

  const translatedPages = translatedPaths.flatMap((path) => {
    const languages = Object.fromEntries(
      routing.locales.map((locale) => [locale, `${origin}/${locale}${path}`]),
    );
    return routing.locales.map((locale) => ({
      url: `${origin}/${locale}${path}`,
      alternates: { languages },
    }));
  });

  return [
    ...translatedPages,
    ...singleLanguagePaths.map(({ path, locale }) => ({
      url: `${origin}/${locale}${path}`,
    })),
    ...[...new Set(productIds)].flatMap((id) =>
      routing.locales.map((locale) => ({
        url: `${origin}/${locale}/products/${id}`,
      })),
    ),
  ];
}
