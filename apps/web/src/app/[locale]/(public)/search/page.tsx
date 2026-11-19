import type { Metadata } from "next";
import { SearchView } from "@/features/products";
import type { CatalogueSearchParams } from "@/features/products";
import { searchProducts } from "@/features/products/server";

export const metadata: Metadata = {
  title: "Search the collection | zat.",
  description:
    "Find your next favourite. Search and filter home tools, beauty products, appliances, accessories and toys.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<CatalogueSearchParams>;
}) {
  const query = await searchParams;
  return <SearchView result={searchProducts(query)} />;
}
