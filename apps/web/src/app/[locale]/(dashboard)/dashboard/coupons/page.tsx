"use client";

import { useTranslations } from "next-intl";

export default function CouponsPage() {
  const t = useTranslations("coupons");

  return (
    <div className="p-8 overflow-hidden">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-3xl font-bold text-foreground text-balance">
              {t("title")}
            </h1>
            <p className="text-muted-foreground mt-2">{t("subtitle")}</p>
          </div>
        </div>
      </div>
      <p className="rounded-xl border border-border bg-card p-6 text-muted-foreground">
        {t("subtitle")}
      </p>
    </div>
  );
}
