import { getTranslations } from "next-intl/server";

import { PageLoading } from "@/components";

export default async function Loading() {
  const t = await getTranslations("common");
  return <PageLoading label={t("loadingPage")} />;
}
