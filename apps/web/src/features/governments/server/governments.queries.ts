import "server-only";

import { apiClient, type paths } from "@/lib";

type GovernmentsQuery = NonNullable<
  paths["/governments"]["get"]["parameters"]["query"]
>;

export async function getGovernments(query: GovernmentsQuery) {
  const { data, response } = await apiClient.GET("/governments", {
    params: { query },
  });

  if (!response.ok || !data) {
    throw new Error(`Failed to load governorates (${response.status})`);
  }

  return data;
}
