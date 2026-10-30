"use client";

import { useTranslations } from "next-intl";
import { EmptyMessage } from "@/components";

export default function BrandsPage() {
  const t = useTranslations("brands");
  const tableT = useTranslations("dashboard.table");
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
      <div className="rounded-lg border border-border bg-card">
        <EmptyMessage message={tableT("empty")} />
      </div>
    </div>
  );
}
