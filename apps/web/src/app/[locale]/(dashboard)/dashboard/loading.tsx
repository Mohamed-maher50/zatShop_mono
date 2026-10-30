import { getTranslations } from "next-intl/server";
import { DashboardListSkeleton } from "@/features/dashboard";

export default async function Loading() {
  const t = await getTranslations("dashboard.table");
  return <DashboardListSkeleton loadingLabel={t("loading")} />;
}
