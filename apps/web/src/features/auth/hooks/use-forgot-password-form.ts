"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import type { ForgotPasswordFormValues } from "@repo/zod";
import { forgotPasswordSchema } from "@repo/zod";

import { AUTH_LINKS_ENUM } from "@/constants/Links";
import { apiClient } from "@/lib";
import { useRouter } from "@/lib/navigation";

export function useForgotPasswordForm() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("auth");
  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function submit(values: ForgotPasswordFormValues) {
    try {
      const { error, response } = await apiClient.POST(
        "/auth/forgotPasswords",
        {
          body: { email: values.email },
          headers: { "Accept-Language": locale },
        },
      );
      if (error || !response.ok) {
        toast.error(
          response.status === 404 ? t("emailNotFound") : t("requestFailed"),
        );
        return;
      }
      toast.success(t("codeSent"));
      router.push(
        `${AUTH_LINKS_ENUM.FORGOT_VERIFICATION_PAGE}?email=${encodeURIComponent(values.email)}`,
      );
    } catch {
      toast.error(t("requestFailed"));
    }
  }

  return { form, onSubmit: form.handleSubmit(submit) };
}
