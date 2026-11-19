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

export async function getProductById(id: string) {
  const { data, response } = await apiClient.GET("/products/{id}", {
    params: { path: { id } },
  });

  if (response.status === 404 || response.status === 400) return null;
  if (!response.ok || !data?.data) {
    throw new Error(`Failed to load product (${response.status})`);
  }

  return data.data;
}
