import "server-only";

import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth/server";
import { apiClient, type paths } from "@/lib";

type CouponsQuery = NonNullable<
  paths["/coupons"]["get"]["parameters"]["query"]
>;

export async function getCoupons(query: CouponsQuery) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    throw new Error("Failed to load coupons (401)");
  }

  const { data, response } = await apiClient.GET("/coupons", {
    params: { query },
    headers: { Authorization: `Bearer ${session.accessToken}` },
    cache: "no-store",
  });

  if (!response.ok || !data) {
    throw new Error(`Failed to load coupons (${response.status})`);
  }

  return data;
}
