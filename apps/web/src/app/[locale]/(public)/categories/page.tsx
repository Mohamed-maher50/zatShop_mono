import type { Metadata } from "next";
import { CategoriesView } from "@/features/categories";
import { listCategories } from "@/features/categories/server";
import { getLocalizedAlternates } from "@/app/seo";
import { getSiteOrigin } from "@/app/site-origin";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Explore the collections | zat.",
    description:
      "Browse decor, antique-inspired pieces, mugs, self-care and gifts. Discover every category and subcategory.",
    alternates: getLocalizedAlternates("/categories", "en", getSiteOrigin()),
    robots: locale === "ar" ? { index: false, follow: true } : undefined,
  };
}

export default async function CategoriesPage() {
  return <CategoriesView categories={await listCategories()} />;
}
