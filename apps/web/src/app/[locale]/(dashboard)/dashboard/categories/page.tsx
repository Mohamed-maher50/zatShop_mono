import { getTranslations } from "next-intl/server";

export default async function CategoriesPage() {
  const t = await getTranslations("categories");
  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground text-balance">
              {t("title")}
            </h1>
            <p className="text-muted-foreground mt-2 text-sm md:text-base">
              {t("subTitle")}
            </p>
          </div>
        </div>
      </div>

      <p className="rounded-xl border border-border bg-card p-6 text-muted-foreground">
        {t("subTitle")}
      </p>
    </div>
  );
}
