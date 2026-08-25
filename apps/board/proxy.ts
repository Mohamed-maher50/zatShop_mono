import createMiddleware from "next-intl/middleware";
import { routing } from "./lib/i18n/routing";

import { withAuth } from "next-auth/middleware";
import { AUTHENTICATION_ROUTES, PRIVATE_ROUTES } from "./constants/auth";

const initIntlMiddleware = createMiddleware(routing);
export default withAuth(
  async function middleware(req) {
    const newUrl = new URL("/", req.nextUrl.origin);

    const isProtectedRoute = PRIVATE_ROUTES.some(
      (r) => r == req.nextUrl.pathname
    );

    if (
      AUTHENTICATION_ROUTES.includes(req.nextUrl.pathname) &&
      req.nextauth.token
    )
      return Response.redirect(newUrl);
    if (!req.nextauth.token && isProtectedRoute) {
      const url = req.nextUrl.clone();
      url.pathname = AUTHENTICATION_ROUTES[0];

      return Response.redirect(url);
    }

    return initIntlMiddleware(req);
  },
  {
    callbacks: {
      authorized: () => true,
    },
  }
);
export const config = {
  matcher: [
    /*
      Matches all request paths except:
      1. Next.js internal paths (_next)
      2. Static files/folders (static, favicon.ico, etc.)
      3. Paths containing a file extension (e.g., .jpg, .css)
    */
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
