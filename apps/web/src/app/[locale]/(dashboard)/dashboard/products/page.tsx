import { DashboardProductsView } from "@/features/products";
import {
  createSearchParamsCache,
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  type SearchParams,
} from "nuqs/server";

export const searchParamsCache = createSearchParamsCache({
  // List your search param keys and associated parsers here:
  keyword: parseAsString.withDefault(""),
  page: parseAsString.withDefault("1"),
  sort: parseAsArrayOf(parseAsString, ",").withDefault([]),
  limit: parseAsInteger.withDefault(10),
  fields: parseAsArrayOf(parseAsString, ",").withDefault([]),
});
type PageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function ProductsPage({ searchParams }: PageProps) {
  await searchParamsCache.parse(searchParams);
  return <DashboardProductsView />;
}
