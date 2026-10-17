import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/features/categories";
import {
  getCategory,
  getCategoryCatalogue,
} from "@/features/categories/server";
import type { CatalogueSearchParams } from "@/features/products";

interface CategoryPageProps {
  params: Promise<{ locale: string; category: string }>;
  searchParams: Promise<CatalogueSearchParams>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getCategory(slug);
  return {
    title: category ? `${category.name} | zat.` : "Category not found | zat.",
    description: category?.detail,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const [{ locale, category }, query] = await Promise.all([
    params,
    searchParams,
  ]);
  const catalogue = getCategoryCatalogue(category, query);
  if (!catalogue) notFound();
  return <CategoryView locale={locale} catalogue={catalogue} />;
}
