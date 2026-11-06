import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { HomeView } from "@/features/storefront/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "homePage.metadata" });
  return { title: t("title"), description: t("description") };
}

export default function Page() {
  return <HomeView />;
}
