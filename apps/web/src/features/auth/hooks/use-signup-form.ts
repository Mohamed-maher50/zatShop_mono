"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import type { SignupFormValues } from "@repo/zod";
import { signupSchema } from "@repo/zod";

import { AUTH_LINKS_ENUM } from "@/constants/Links";
import { apiClient } from "@/lib";
import { getPathname, useRouter } from "@/lib/navigation";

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
      const { error, response } = await apiClient.POST("/auth/signup", {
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
    } catch {
      toast.error(t("requestFailed"));
      return;
    }

    try {
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        callbackUrl: getPathname({ href: destinationPath, locale }),
        redirect: false,
      });
      if (result?.ok && !result.error) {
        toast.success(t("accountCreated"));
        router.replace(destinationPath);
        router.refresh();
        return;
      }
    } catch {
      // The account was created; let the user sign in manually.
    }
    toast.success(t("accountCreatedSignIn"));
    router.replace(
      destinationPath === "/checkout"
        ? "/auth/signin?callbackUrl=/checkout"
        : AUTH_LINKS_ENUM.SIGNIN_PAGE,
    );
  }

  return { form, onSubmit: form.handleSubmit(submit) };
}
