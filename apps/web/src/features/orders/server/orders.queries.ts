import "server-only";

import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth/server";
import { apiClient, type paths } from "@/lib";

type OrdersQuery = NonNullable<
  paths["/orders"]["get"]["parameters"]["query"]
>;

export async function getOrders(query: OrdersQuery) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    throw new Error("Failed to load orders (401)");
  }

  const { data, response } = await apiClient.GET("/orders", {
    params: { query },
    headers: { Authorization: `Bearer ${session.accessToken}` },
    cache: "no-store",
  });

  if (!response.ok || !data) {
    throw new Error(`Failed to load orders (${response.status})`);
  }

  return data;
}
