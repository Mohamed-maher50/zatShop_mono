import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { DashboardCategoriesView } from "@/features/categories";
import { listApiCategories } from "@/features/categories/server";

export default async function CategoriesPage({
  searchParams,
  params,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
  params: Promise<{ locale: string }>;
}) {
  const [{ page: requestedPage }, { locale }] = await Promise.all([
    searchParams,
    params,
  ]);
  const parsedPage = Number(
    Array.isArray(requestedPage) ? requestedPage[0] : requestedPage,
  );
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const limit = 10;
  const [result, t, tableT] = await Promise.all([
    listApiCategories(page, limit),
    getTranslations("categories"),
    getTranslations("dashboard.table"),
  ]);
  if (page > Math.max(1, result.pageCount)) {
    redirect(
      `/${locale}/dashboard/categories?page=${Math.max(1, result.pageCount)}`,
    );
  }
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
      categoryCount={t("count", { count: result.total })}
      categoryNames={categoryNames}
      categories={result.rows}
      emptyMessage={tableT("empty")}
      nameLabel={tableT("name")}
      slugLabel={tableT("slug")}
      page={page}
      pageCount={result.pageCount}
      total={result.total}
      paginationLabel={tableT("pagination", {
        current: page,
        count: result.pageCount,
        total: result.total,
      })}
      previousLabel={tableT("previous")}
      nextLabel={tableT("next")}
      pageLabelTemplate={tableT("goToPage", { page: "{page}" })}
      jumpForwardLabel={tableT("jumpForward")}
      jumpBackwardLabel={tableT("jumpBackward")}
      subtitle={t("subTitle")}
      title={t("title")}
    />
  );
}
