"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import type { VerificationFormValues } from "@repo/zod";
import { forgotPasswordSchema, verifyResetCodeSchema } from "@repo/zod";

import { AUTH_LINKS_ENUM } from "@/constants/Links";
import { apiClient } from "@/lib";
import { useRouter } from "@/lib/navigation";
import { useSearchParams } from "next/navigation";
import { resetCodeSession } from "../reset-code-session";

export function useVerificationForm() {
  const router = useRouter();
  const locale = useLocale();
  const params = useSearchParams();
  const t = useTranslations("auth");
  const [isResending, setIsResending] = useState(false);
  const email = params.get("email");
  const parsedEmail = forgotPasswordSchema.safeParse({ email });
  const verifiedEmail = parsedEmail.success ? parsedEmail.data.email : null;
  const form = useForm<VerificationFormValues>({
    resolver: zodResolver(verifyResetCodeSchema),
    defaultValues: { email: verifiedEmail ?? "", resetCode: "" },
  });
  const resetCode = useWatch({ control: form.control, name: "resetCode" });

  useEffect(() => {
    if (!verifiedEmail) router.replace(AUTH_LINKS_ENUM.FORGOT_PASSWORD_PAGE);
    else form.setValue("email", verifiedEmail);
  }, [verifiedEmail, form, router]);

  async function submit(values: VerificationFormValues) {
    if (!parsedEmail.success) return;
    try {
      const { error, response } = await apiClient.POST(
        "/auth/verifyResetCode",
        {
          body: { email: parsedEmail.data.email, resetCode: values.resetCode },
        },
      );
      if (error || !response.ok) {
        toast.error(
          response.status === 400 ? t("invalidCode") : t("requestFailed"),
        );
        return;
      }
      resetCodeSession.save(parsedEmail.data.email, values.resetCode);
      toast.success(t("codeVerified"));
      router.push(
        `${AUTH_LINKS_ENUM.NEW_PASSWORD_PAGE}?email=${encodeURIComponent(parsedEmail.data.email)}`,
      );
    } catch {
      toast.error(t("requestFailed"));
    }
  }

  async function resend() {
    if (!parsedEmail.success || isResending) return;
    setIsResending(true);
    try {
      const { error, response } = await apiClient.POST(
        "/auth/forgotPasswords",
        {
          body: { email: parsedEmail.data.email },
          headers: { "Accept-Language": locale },
        },
      );
      if (error || !response.ok) {
        toast.error(t("requestFailed"));
        return;
      }
      toast.success(t("codeSent"));
    } catch {
      toast.error(t("requestFailed"));
    } finally {
      setIsResending(false);
    }
  }

  return {
    form,
    email,
    resetCode,
    isResending,
    onSubmit: form.handleSubmit(submit),
    resend,
  };
}
