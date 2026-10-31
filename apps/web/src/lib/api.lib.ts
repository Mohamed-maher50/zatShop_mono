import createClient from "openapi-fetch";
import { getSession } from "next-auth/react";
import { baseUrl } from "@/constants/api";
import type { paths } from "./api-schema";
export const apiClient = createClient<paths>({ baseUrl });

apiClient.use({
  async onRequest({ request }) {
    if (typeof window === "undefined") return;
    const session = await getSession({ broadcast: false });
    const accessToken = (session as { accessToken?: string } | null)
      ?.accessToken;
    if (accessToken)
      request.headers.set("Authorization", `Bearer ${accessToken}`);
  },
});

export type { components, paths } from "./api-schema";
