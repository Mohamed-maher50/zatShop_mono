import "server-only";

import { apiClient, type paths } from "@/lib";

type BrandsQuery = NonNullable<
  paths["/brands"]["get"]["parameters"]["query"]
>;

export async function getBrands(query: BrandsQuery) {
  const { data, response } = await apiClient.GET("/brands", {
    params: { query },
  });

  if (!response.ok || !data) {
    throw new Error(`Failed to load brands (${response.status})`);
  }

  return data;
}
