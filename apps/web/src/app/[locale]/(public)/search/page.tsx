import type { Metadata } from "next";
import { SearchView } from "@/features/products";
import type { CatalogueSearchParams } from "@/features/products";
import { searchProducts } from "@/features/products/server";

export const metadata: Metadata = {
  title: "Search the collection | zat.",
  description:
    "Find your next favourite. Search and filter home decor, mugs, antiques and thoughtful gifts.",
};

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<CatalogueSearchParams>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  return <SearchView locale={locale} result={searchProducts(query)} />;
}
