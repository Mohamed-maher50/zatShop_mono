import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getSiteOrigin } from "./site-origin";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        ...routing.locales.flatMap((locale) =>
          ["auth", "checkout", "dashboard", "favorites", "profile"].map(
            (path) => `/${locale}/${path}`,
          ),
        ),
      ],
    },
    sitemap: `${getSiteOrigin()}/sitemap.xml`,
  };
}
