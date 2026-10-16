import createMiddleware from "next-intl/middleware";
import { routing } from "@/features/dashboard/lib/i18n/routing";

import { withAuth } from "next-auth/middleware";
import {
  AUTHENTICATION_ROUTES,
  PRIVATE_ROUTES,
} from "@/features/dashboard/constants/auth";

const initIntlMiddleware = createMiddleware(routing);
export default withAuth(
  async function middleware(req) {
    const intlResponse = initIntlMiddleware(req);
    const { pathname } = req.nextUrl;
    const locale = routing.locales.find(
      (supportedLocale) =>
        pathname === `/${supportedLocale}` ||
        pathname.startsWith(`/${supportedLocale}/`),
    );

    // Let next-intl add a missing locale before evaluating application routes.
    if (!locale) {
      return intlResponse;
    }

    const pathnameWithoutLocale = pathname.slice(locale.length + 1) || "/";
    const newUrl = new URL(`/${locale}`, req.nextUrl.origin);

    const isProtectedRoute = PRIVATE_ROUTES.some(
      (route) => route === pathnameWithoutLocale,
    );

    if (
      AUTHENTICATION_ROUTES.includes(pathnameWithoutLocale) &&
      req.nextauth.token
    )
      return Response.redirect(newUrl);
    if (!req.nextauth.token && isProtectedRoute) {
      const url = req.nextUrl.clone();
      url.pathname = `/${locale}${AUTHENTICATION_ROUTES[0]}`;

      return Response.redirect(url);
    }

    return intlResponse;
  },
  {
    callbacks: {
      authorized: () => true,
    },
  },
);
export const config = {
  matcher: [
    /*
      Matches all request paths except:
      1. Next.js internal paths (_next)
      2. Static files/folders (static, favicon.ico, etc.)
      3. Paths containing a file extension (e.g., .jpg, .css)
    */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
