import type { Session } from "next-auth";

import { PRIVATE_ROUTES } from "@/constants/auth";

// Public, client-safe routing API shared by the proxy and server guards.
export function isPrivateRoute(pathname: string) {
  return PRIVATE_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function getPageAccessRedirect(
  pathname: string,
  session: Pick<Session, "user" | "accessToken"> | null,
) {
  if (!isPrivateRoute(pathname)) return null;

  const isDashboard =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  if (!session?.user?.id || !session.accessToken) {
    const params = new URLSearchParams({ callbackUrl: pathname });
    return `${isDashboard ? "/auth/login" : "/auth/signin"}?${params}`;
  }
  if (
    isDashboard &&
    session.user.role !== "admin" &&
    session.user.role !== "manager"
  ) {
    return "/";
  }
  return null;
}

export function getSafeAuthCallback(value: string | null) {
  if (!value?.startsWith("/") || value.startsWith("//")) return "/";
  try {
    const decoded = decodeURIComponent(value);
    if (
      decoded.startsWith("//") ||
      // eslint-disable-next-line no-control-regex -- Reject controls before URL normalization removes them.
      /[\\\u0000-\u001f\u007f]/.test(decoded)
    )
      return "/";
    const url = new URL(value, "https://auth.local");
    const decodedUrl = new URL(decoded, "https://auth.local");
    if (
      url.origin !== "https://auth.local" ||
      decodedUrl.origin !== "https://auth.local" ||
      url.pathname.startsWith("//") ||
      decodedUrl.pathname.startsWith("//") ||
      /^\/(?:auth|api|_next|ar|en)(?:\/|$)/.test(decodedUrl.pathname)
    )
      return "/";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}
