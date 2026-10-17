"use client";

import { useTranslations } from "next-intl";

export default function OrdersPage() {
  const t = useTranslations("orders");

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground text-balance">
          {t("title")}
        </h1>
        <p className="text-muted-foreground mt-2">{t("subtitle")}</p>
      </div>

      <p className="rounded-xl border border-border bg-card p-6 text-muted-foreground">
        {t("subtitle")}
      </p>
    </div>
  );
}
