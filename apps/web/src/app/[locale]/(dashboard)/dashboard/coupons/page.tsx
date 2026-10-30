"use client";

import { useTranslations } from "next-intl";
import {
  EmptyMessage,
  PageContainer,
  PageHeader,
  PageTitle,
  Paragraph,
} from "@/components";
import { DashboardCouponCreateDialog } from "@/features/coupons";

export default function CouponsPage() {
  const t = useTranslations("coupons");
  const tableT = useTranslations("dashboard.table");

  return (
    <PageContainer variant="dashboard">
      <PageHeader
        variant="dashboard"
        className="flex items-start justify-between gap-4"
      >
        <div>
          <PageTitle variant="dashboard">{t("title")}</PageTitle>
          <Paragraph muted className="mt-2 leading-normal md:text-base">
            {t("subtitle")}
          </Paragraph>
        </div>
        <DashboardCouponCreateDialog />
      </PageHeader>
      <div className="rounded-lg border border-border bg-card">
        <EmptyMessage message={tableT("empty")} />
      </div>
    </PageContainer>
  );
}
