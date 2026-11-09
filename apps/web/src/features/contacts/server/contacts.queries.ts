import "server-only";

import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth/server";
import { apiClient, type paths } from "@/lib";

type ContactsQuery = NonNullable<
  paths["/contacts"]["get"]["parameters"]["query"]
>;

export async function getContacts(query: ContactsQuery) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    throw new Error("Failed to load contacts (401)");
  }

  const { data, response } = await apiClient.GET("/contacts", {
    params: { query },
    headers: { Authorization: `Bearer ${session.accessToken}` },
    cache: "no-store",
  });

  if (!response.ok || !data) {
    throw new Error(`Failed to load contacts (${response.status})`);
  }

  return data;
}
