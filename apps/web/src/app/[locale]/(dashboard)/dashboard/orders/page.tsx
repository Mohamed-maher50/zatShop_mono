"use client";

import { useTranslations } from "next-intl";
import { EmptyMessage } from "@/components";

export default function OrdersPage() {
  const t = useTranslations("orders");
  const tableT = useTranslations("dashboard.table");

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground text-balance">
          {t("title")}
        </h1>
        <p className="text-muted-foreground mt-2">{t("subtitle")}</p>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <EmptyMessage message={tableT("empty")} />
      </div>
    </div>
  );
}
