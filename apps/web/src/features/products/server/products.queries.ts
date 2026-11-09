import "server-only";

import { apiClient, type paths } from "@/lib";

type ProductsQuery = NonNullable<
  paths["/products"]["get"]["parameters"]["query"]
>;

export async function getProducts(query: ProductsQuery) {
  const { data, response } = await apiClient.GET("/products", {
    params: { query },
  });

  if (!response.ok || !data) {
    throw new Error(`Failed to load products (${response.status})`);
  }

  return data;
}
