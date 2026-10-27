import { getTranslations } from "next-intl/server";
import { DashboardCategoriesView } from "@/features/categories";
import { listApiCategories } from "@/features/categories/server";

export default async function CategoriesPage() {
  const [categories, t] = await Promise.all([
    listApiCategories(),
    getTranslations("categories"),
  ]);
  const categoryNames = {
    accessories: t("names.accessories"),
    antiques: t("names.antiques"),
    "beauty-products": t("names.beauty-products"),
    "cleaning-supplies": t("names.cleaning-supplies"),
    "electrical-appliances": t("names.electrical-appliances"),
    "home-tools": t("names.home-tools"),
    "office-supplies": t("names.office-supplies"),
    "printed-goods": t("names.printed-goods"),
  };

  return (
    <DashboardCategoriesView
      categoryCount={t("count", { count: categories.length })}
      categoryNames={categoryNames}
      categories={categories}
      subtitle={t("subTitle")}
      title={t("title")}
    />
  );
}
