import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/features/categories";
import {
  getCategory,
  getCategoryCatalogue,
} from "@/features/categories/server";
import type { CatalogueSearchParams } from "@/features/products";

interface SubcategoryPageProps {
  params: Promise<{ locale: string; category: string; subcategory: string }>;
  searchParams: Promise<CatalogueSearchParams>;
}

export async function generateMetadata({
  params,
}: SubcategoryPageProps): Promise<Metadata> {
  const { category: slug, subcategory: childSlug } = await params;
  const category = getCategory(slug);
  const subcategory = category?.subcategories.find(
    (item) => item.slug === childSlug,
  );
  return {
    title: subcategory
      ? `${subcategory.name} — ${category?.name} | zat.`
      : "Collection not found | zat.",
    description: subcategory?.description,
  };
}

export default async function SubcategoryPage({
  params,
  searchParams,
}: SubcategoryPageProps) {
  const [{ locale, category, subcategory }, query] = await Promise.all([
    params,
    searchParams,
  ]);
  const catalogue = getCategoryCatalogue(category, query, subcategory);
  if (!catalogue) notFound();
  return <CategoryView locale={locale} catalogue={catalogue} />;
}
