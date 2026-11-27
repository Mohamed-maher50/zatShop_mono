"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import type { ResetPasswordFormValues } from "@repo/zod";
import { forgotPasswordSchema, resetPasswordFormSchema } from "@repo/zod";

import { AUTH_LINKS_ENUM } from "@/constants/Links";
import { apiClient } from "@/lib";
import { useRouter } from "@/lib/navigation";
import { resetCodeSession } from "../reset-code-session";

const subscribeToSession = () => () => {};
const getServerResetCode = () => undefined;

export function useResetPasswordForm() {
  const router = useRouter();
  const locale = useLocale();
  const params = useSearchParams();
  const t = useTranslations("auth");
  const [resetCompleted, setResetCompleted] = useState(false);
  const email = params.get("email");
  const parsedEmail = forgotPasswordSchema.safeParse({ email });
  const validEmail = parsedEmail.success ? parsedEmail.data.email : null;
  const resetCode = useSyncExternalStore(
    subscribeToSession,
    () => (validEmail ? resetCodeSession.read(validEmail) : null),
    getServerResetCode,
  );
  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { newPassword: "", passwordConfirm: "" },
  });

  useEffect(() => {
    if (resetCompleted) return;
    if (resetCode === undefined) return;
    if (!validEmail) {
      router.replace(AUTH_LINKS_ENUM.FORGOT_PASSWORD_PAGE);
      return;
    }
    if (!resetCode) {
      router.replace(
        `${AUTH_LINKS_ENUM.FORGOT_VERIFICATION_PAGE}?email=${encodeURIComponent(validEmail)}`,
      );
    }
  }, [resetCode, resetCompleted, router, validEmail]);

  async function submit(values: ResetPasswordFormValues) {
    if (!validEmail || !resetCode) return;
    try {
      const { error, response } = await apiClient.PUT("/auth/resetPassword", {
        headers: { "Accept-Language": locale },
        body: {
          email: validEmail,
          resetCode,
          newPassword: values.newPassword,
          passwordConfirm: values.passwordConfirm,
        },
      });
      if (error || !response.ok) {
        toast.error(
          response.status === 400 ? t("invalidCode") : t("requestFailed"),
        );
        return;
      }
      setResetCompleted(true);
      resetCodeSession.clear();
      toast.success(t("passwordReset"));
      router.replace(AUTH_LINKS_ENUM.SIGNIN_PAGE);
    } catch {
      toast.error(t("requestFailed"));
    }
  }

  return {
    form,
    ready: Boolean(resetCode),
    onSubmit: form.handleSubmit(submit),
  };
}
