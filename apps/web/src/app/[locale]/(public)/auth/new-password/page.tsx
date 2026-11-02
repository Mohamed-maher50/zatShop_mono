import { ResetPasswordForm } from "@/features/auth";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

export default async function ResetPasswordPage() {
  const t = await getTranslations("auth.resetPassword");
  return (
    <Suspense fallback={<div>{t("loading")}</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
