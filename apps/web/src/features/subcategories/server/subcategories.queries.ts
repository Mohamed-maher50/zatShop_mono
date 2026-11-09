import "server-only";

import { apiClient, type paths } from "@/lib";

type SubcategoriesQuery = NonNullable<
  paths["/subcategories"]["get"]["parameters"]["query"]
>;

export async function getSubcategories(query: SubcategoriesQuery) {
  const { data, response } = await apiClient.GET("/subcategories", {
    params: { query },
  });

  if (!response.ok || !data) {
    throw new Error(`Failed to load subcategories (${response.status})`);
  }

  return data;
}
