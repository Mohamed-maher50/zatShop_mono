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

import { activationSession } from "../activation-session";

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
  const signinPath =
    destination === "/"
      ? AUTH_LINKS_ENUM.SIGNIN_PAGE
      : `${AUTH_LINKS_ENUM.SIGNIN_PAGE}?callbackUrl=${encodeURIComponent(destination)}`;
  const [isResending, setIsResending] = useState(false);
  const form = useForm<AccountActivationFormValues>({
    resolver: zodResolver(accountActivationFormSchema),
    defaultValues: { verificationCode: "" },
  });
  const code = useWatch({ control: form.control, name: "verificationCode" });
  useEffect(() => {
    if (!email || !activationSession.read(email)) router.replace(signinPath);
  }, [email, router, signinPath]);

  async function submit(values: AccountActivationFormValues) {
    if (!email) return;
    try {
      const activationToken = activationSession.read(email);
      if (!activationToken) {
        router.replace(signinPath);
        return;
      }
      const result = await signIn("activation", {
        email,
        verificationCode: values.verificationCode,
        activationToken,
        locale,
        redirect: false,
        callbackUrl: getPathname({ href: destination, locale }),
      });
      if (result?.ok && !result.error) {
        activationSession.clear();
        toast.success(t("activation.verified"));
        form.reset();
        router.replace(destination);
        router.refresh();
      } else {
        toast.error(
          t(
            result?.error === "ActivationRateLimited"
              ? "activation.tryLater"
              : "activation.invalidDetails",
          ),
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
