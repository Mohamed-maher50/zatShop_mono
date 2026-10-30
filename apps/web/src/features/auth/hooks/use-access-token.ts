"use client";

import { useSession } from "next-auth/react";

interface SessionWithAccessToken {
  accessToken?: string;
}

export function useAccessToken() {
  const { data: session, status } = useSession();
  const accessToken = (session as SessionWithAccessToken | null)?.accessToken;

  return {
    accessToken,
    loading: status === "loading",
  };
}
