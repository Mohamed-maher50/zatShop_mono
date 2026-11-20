import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { HomeView } from "@/features/storefront/server";
import { routing } from "@/i18n/routing";
import { getLocalizedAlternates } from "@/app/seo";
import { getSiteOrigin } from "@/app/site-origin";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "homePage.metadata" });
  const title = t("title");
  const description = t("description");
  return {
    title,
    description,
    alternates: getLocalizedAlternates(
      "",
      locale,
      getSiteOrigin(),
      routing.locales,
    ),
    openGraph: {
      title,
      description,
      url: `/${locale}`,
      locale,
      siteName: "zat.",
      type: "website",
      images: ["/home/editorial-hero.webp"],
    },
  };
}

export default function Page() {
  return <HomeView />;
}
