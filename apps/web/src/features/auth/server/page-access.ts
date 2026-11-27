import "server-only";

import { getServerSession } from "next-auth";
import { getLocale } from "next-intl/server";

import { redirect } from "@/lib/navigation";

import { getPageAccessRedirect } from "../routing";
import { authOptions } from "./auth-options";

export async function requirePageAccess(pathname: string) {
  const [session, locale] = await Promise.all([
    getServerSession(authOptions),
    getLocale(),
  ]);
  const destination = getPageAccessRedirect(pathname, session);
  if (destination) redirect({ href: destination, locale });
}
