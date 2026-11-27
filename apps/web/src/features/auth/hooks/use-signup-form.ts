"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import type { SignupFormValues } from "@repo/zod";
import { signupSchema } from "@repo/zod";

import { AUTH_LINKS_ENUM } from "@/constants/Links";
import { apiClient } from "@/lib";
import { useRouter } from "@/lib/navigation";

import { activationSession } from "../activation-session";

export function useSignupForm() {
  const router = useRouter();
  const locale = useLocale();
  const destinationPath =
    useSearchParams().get("callbackUrl") === "/checkout" ? "/checkout" : "/";
  const t = useTranslations("auth");
  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      passwordConfirm: "",
      phone: "",
    },
  });

  async function submit(values: SignupFormValues) {
    try {
      const { data, error, response } = await apiClient.POST("/auth/signup", {
        headers: { "Accept-Language": locale },
        body: {
          name: values.name,
          email: values.email,
          password: values.password,
          passwordConfirm: values.passwordConfirm,
          phone: values.phone || undefined,
        },
      });
      if (error || !response.ok) {
        toast.error(
          response.status === 400 ? t("accountExists") : t("requestFailed"),
        );
        return;
      }
      activationSession.save(values.email, data.activationToken);
      const params = new URLSearchParams({ email: values.email });
      if (destinationPath === "/checkout")
        params.set("callbackUrl", "/checkout");
      if (data?.emailSent) toast.success(t("activation.sent"));
      else toast.error(t("activation.deliveryFailed"));
      form.reset();
      router.replace(`${AUTH_LINKS_ENUM.ACTIVATE_ACCOUNT_PAGE}?${params}`);
    } catch {
      toast.error(t("requestFailed"));
      return;
    }
  }

  return { form, onSubmit: form.handleSubmit(submit) };
}
