import "server-only";

import { apiClient, type paths } from "@/lib";

type CitiesQuery = NonNullable<
  paths["/cities"]["get"]["parameters"]["query"]
>;

export async function getCities(query: CitiesQuery) {
  const { data, response } = await apiClient.GET("/cities", {
    params: { query },
  });

  if (!response.ok || !data) {
    throw new Error(`Failed to load cities (${response.status})`);
  }

  return data;
}
