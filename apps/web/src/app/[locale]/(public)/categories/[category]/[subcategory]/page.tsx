import type { CatalogueSearchParams } from "@/features/products";

interface SubcategoryPageProps {
  params: Promise<{ locale: string; category: string; subcategory: string }>;
  searchParams: Promise<CatalogueSearchParams>;
}

// export default async function SubcategoryPage({
//   params,
//   searchParams,
// }: SubcategoryPageProps) {
//   const [{ locale, category, subcategory }, query] = await Promise.all([
//     params,
//     searchParams,
//   ]);
//   const catalogue = getCategoryCatalogue(category, query, subcategory);
//   if (!catalogue) notFound();
//   return <CategoryView locale={locale} catalogue={catalogue} />;
// }
