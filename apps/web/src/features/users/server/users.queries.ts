import "server-only";

import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth/server";
import { apiClient, type paths } from "@/lib";

type UsersQuery = NonNullable<
  paths["/users"]["get"]["parameters"]["query"]
>;

export async function getUsers(query: UsersQuery) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    throw new Error("Failed to load users (401)");
  }

  const { data, response } = await apiClient.GET("/users", {
    params: { query },
    headers: { Authorization: `Bearer ${session.accessToken}` },
    cache: "no-store",
  });

  if (!response.ok || !data) {
    throw new Error(`Failed to load users (${response.status})`);
  }

  return data;
}
