import type { Metadata } from "next";
import { SearchView } from "@/features/products";
import { loadSearchQuery } from "@/features/products";
import { getSearchCatalogue } from "@/features/products/server";

export const metadata: Metadata = {
  title: "Search the collection | zat.",
  description:
    "Find your next favourite. Search and filter home tools, beauty products, appliances, accessories and toys.",
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = await loadSearchQuery(searchParams);
  return <SearchView result={await getSearchCatalogue(filters)} />;
}
