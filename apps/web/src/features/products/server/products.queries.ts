import "server-only";

import { cacheLife } from "next/cache";
import { apiClient, type paths } from "@/lib";

export type ProductsQuery = NonNullable<
  paths["/products"]["get"]["parameters"]["query"]
>;

export async function getProducts(query: ProductsQuery) {
  "use cache";

  cacheLife("minutes");

  const { data, response } = await apiClient.GET("/products", {
    params: { query },
  });

  if (!response.ok || !data) {
    throw new Error(`Failed to load products (${response.status})`);
  }

  return data;
}
