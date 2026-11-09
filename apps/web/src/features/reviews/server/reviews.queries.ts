import "server-only";

import { apiClient, type paths } from "@/lib";

type ReviewsQuery = NonNullable<
  paths["/reviews"]["get"]["parameters"]["query"]
>;

export async function getReviews(query: ReviewsQuery) {
  const { data, response } = await apiClient.GET("/reviews", {
    params: { query },
  });

  if (!response.ok || !data) {
    throw new Error(`Failed to load reviews (${response.status})`);
  }

  return data;
}
