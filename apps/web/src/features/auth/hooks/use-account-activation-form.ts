"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import type { AccountActivationFormValues } from "@repo/zod";
import { accountActivationFormSchema, forgotPasswordSchema } from "@repo/zod";

import { AUTH_LINKS_ENUM } from "@/constants/Links";
import { apiClient } from "@/lib";
import { getPathname, useRouter } from "@/lib/navigation";

export function useAccountActivationForm() {
  const router = useRouter();
  const locale = useLocale();
  const params = useSearchParams();
  const parsedEmail = forgotPasswordSchema.safeParse({
    email: params.get("email"),
  });
  const email = parsedEmail.success ? parsedEmail.data.email : null;
  const requestedReturn = params.get("callbackUrl");
  const destination =
    requestedReturn === "/checkout" || requestedReturn === "/dashboard"
      ? requestedReturn
      : "/";
  const t = useTranslations("auth");
  const [isResending, setIsResending] = useState(false);
  const form = useForm<AccountActivationFormValues>({
    resolver: zodResolver(accountActivationFormSchema),
    defaultValues: { verificationCode: "", password: "" },
  });
  const code = useWatch({ control: form.control, name: "verificationCode" });
  useEffect(() => {
    if (!email) router.replace(AUTH_LINKS_ENUM.SIGNIN_PAGE);
  }, [email, router]);

  async function submit(values: AccountActivationFormValues) {
    if (!email) return;
    try {
      const { error, response } = await apiClient.POST("/auth/activate", {
        headers: { "Accept-Language": locale },
        body: {
          email,
          verificationCode: values.verificationCode,
          password: values.password,
        },
      });
      if (error || !response.ok) {
        toast.error(
          response.status === 429
            ? t("activation.tryLater")
            : t("activation.invalidDetails"),
        );
        return;
      }
      toast.success(t("activation.verified"));
      form.reset();
      let result;
      try {
        result = await signIn("credentials", {
          email,
          password: values.password,
          redirect: false,
          callbackUrl: getPathname({ href: destination, locale }),
        });
      } catch {
        router.replace(AUTH_LINKS_ENUM.SIGNIN_PAGE);
        return;
      }
      if (result?.ok && !result.error) {
        router.replace(destination);
        router.refresh();
      } else {
        router.replace(
          destination === "/checkout"
            ? "/auth/signin?callbackUrl=/checkout"
            : AUTH_LINKS_ENUM.SIGNIN_PAGE,
        );
      }
    } catch {
      toast.error(t("requestFailed"));
    }
  }

  async function resend() {
    if (!email || isResending || form.formState.isSubmitting) return;
    setIsResending(true);
    try {
      const { error, response } = await apiClient.POST(
        "/auth/resendActivation",
        { body: { email }, headers: { "Accept-Language": locale } },
      );
      if (error || !response.ok) {
        toast.error(
          response.status === 429
            ? t("activation.tryLater")
            : t("requestFailed"),
        );
        return;
      }
      form.setValue("verificationCode", "");
      toast.success(t("activation.resendRequested"));
    } catch {
      toast.error(t("requestFailed"));
    } finally {
      setIsResending(false);
    }
  }
  return {
    form,
    email,
    code,
    isResending,
    onSubmit: form.handleSubmit(submit),
    resend,
  };
}
