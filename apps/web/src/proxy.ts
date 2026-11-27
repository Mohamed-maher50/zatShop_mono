import createMiddleware from "next-intl/middleware";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getPageAccessRedirect, isPrivateRoute } from "./features/auth/routing";
import { routing } from "./i18n/routing";
import { getPathname } from "./lib/navigation";

const localize = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const response = localize(request);
  if (response.headers.has("location")) return response;

  const [, locale, ...segments] = request.nextUrl.pathname.split("/");
  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    return response;
  }
  const pathname = `/${segments.join("/")}`;
  if (!isPrivateRoute(pathname)) return response;

  const token = await getToken({ req: request });
  const destination = getPageAccessRedirect(
    pathname,
    token
      ? {
          accessToken: token.accessToken ?? "",
          user: { id: token.sub ?? "", role: token.role ?? "user" },
        }
      : null,
  );
  if (!destination) return response;

  const url = new URL(getPathname({ href: destination, locale }), request.url);
  if (url.searchParams.has("callbackUrl")) {
    url.searchParams.set("callbackUrl", `${pathname}${request.nextUrl.search}`);
  }
  return NextResponse.redirect(url);
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
