import { VerificationForm } from "@/features/auth";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

export default async function VerificationPage() {
  const t = await getTranslations("auth.verification");
  return (
    <Suspense fallback={<div>{t("loading")}</div>}>
      <VerificationForm />
    </Suspense>
  );
}
