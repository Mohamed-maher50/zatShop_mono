import type { CatalogueSearchParams } from "@/features/products";

interface CategoryPageProps {
  params: Promise<{ locale: string; category: string }>;
  searchParams: Promise<CatalogueSearchParams>;
}

// export async function generateMetadata({
//   params,
// }: CategoryPageProps): Promise<Metadata> {
//   const { category: slug } = await params;
//   const category = getCategory(slug);
//   const remoteCategory = category
//     ? undefined
//     : await getStorefrontCategory(slug).catch(() => undefined);
//   return {
//     title:
//       category || remoteCategory
//         ? `${category?.name ?? remoteCategory?.name} | zat.`
//         : "Category not found | zat.",
//     description: category?.detail,
//   };
// }

// export default async function CategoryPage({
//   params,
//   searchParams,
// }: CategoryPageProps) {
//   const [{ locale, category }, query] = await Promise.all([
//     params,
//     searchParams,
//   ]);
//   // const catalogue = getCategoryCatalogue(category, query);
//   // if (catalogue) return <CategoryView locale={locale} catalogue={catalogue} />;

//   const remoteCategory = await getStorefrontCategory(category).catch(
//     () => undefined,
//   );
//   if (!remoteCategory) notFound();
//   const productsResult = await getCollectionProducts({
//     categorySlugs: [category],
//     limit: 24,
//     locale,
//   })
//     .then((products) => ({ products, error: false }))
//     .catch(() => ({ products: [], error: true }));
//   return (
//     <StorefrontCategoryView
//       category={remoteCategory}
//       locale={locale}
//       {...productsResult}
//     />
//   );
// }
