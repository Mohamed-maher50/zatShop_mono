import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { loadSearchQuery, ProductsView } from "@/features/products";
import { getSearchCatalogue } from "@/features/products/server";
import { routing } from "@/i18n/routing";
import { getLocalizedAlternates } from "@/app/seo";
import { getSiteOrigin } from "@/app/site-origin";

interface ProductsPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
  searchParams,
}: ProductsPageProps): Promise<Metadata> {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const t = await getTranslations({ locale, namespace: "productsPage" });
  const title = `${t("products")} | zat.`;
  const description = t("description");

  return {
    title,
    description,
    alternates: getLocalizedAlternates(
      "/products",
      locale,
      getSiteOrigin(),
      routing.locales,
    ),
    robots:
      Object.keys(query).length > 0
        ? { index: false, follow: true }
        : undefined,
    openGraph: {
      title,
      description,
      url: `/${locale}/products`,
      locale,
      siteName: "zat.",
      type: "website",
    },
  };
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const filters = await loadSearchQuery(searchParams);

  return <ProductsView result={await getSearchCatalogue(filters)} />;
}
