"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { getProviders, signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { getPathname, useRouter } from "@/lib/navigation";
import type { LoginFormValues } from "@repo/zod";
import { loginSchema } from "@repo/zod";
import { AUTH_LINKS_ENUM } from "@/constants/Links";

import { apiClient } from "@/lib";
import { activationSession } from "../activation-session";

export function useCredentialsForm(destination: "shop" | "dashboard") {
  const router = useRouter();
  const locale = useLocale();
  const requestedReturn = useSearchParams().get("callbackUrl");
  const t = useTranslations("auth");
  const [googleAvailable, setGoogleAvailable] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (destination !== "shop") return;
    let active = true;

    async function loadProviders() {
      try {
        const providers = await getProviders();
        if (active) setGoogleAvailable(Boolean(providers?.google));
      } catch (error) {
        console.error("Unable to load sign-in providers", error);
      }
    }

    void loadProviders();
    return () => {
      active = false;
    };
  }, [destination]);

  async function submit(values: LoginFormValues) {
    const destinationPath =
      destination === "dashboard"
        ? "/dashboard"
        : requestedReturn === "/checkout"
          ? "/checkout"
          : "/";
    try {
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        callbackUrl: getPathname({ href: destinationPath, locale }),
        redirect: false,
      });
      if (result?.error === "EmailNotVerified") {
        const pending = await apiClient.POST("/auth/login", {
          body: { email: values.email, password: values.password },
        });
        if (
          pending.response.status !== 403 ||
          !pending.error ||
          !("activationToken" in pending.error) ||
          typeof pending.error.activationToken !== "string"
        ) {
          toast.error(t("requestFailed"));
          return;
        }
        activationSession.save(values.email, pending.error.activationToken);
        form.reset();
        const params = new URLSearchParams({ email: values.email });
        if (destinationPath !== "/") params.set("callbackUrl", destinationPath);
        toast.info(t("activation.required"));
        router.replace(`${AUTH_LINKS_ENUM.ACTIVATE_ACCOUNT_PAGE}?${params}`);
        return;
      }
      if (!result?.ok || result.error) {
        toast.error(t("invalidCredentials"));
        return;
      }
      toast.success(t("signedIn"));
      router.replace(destinationPath);
      router.refresh();
    } catch {
      toast.error(t("requestFailed"));
    }
  }

  async function signInWithGoogle() {
    if (!googleAvailable || isGoogleSubmitting) return;
    setIsGoogleSubmitting(true);
    try {
      const destinationPath =
        requestedReturn === "/checkout" ? "/checkout" : "/";
      await signIn("google", {
        callbackUrl: getPathname({ href: destinationPath, locale }),
      });
    } catch {
      toast.error(t("requestFailed"));
    } finally {
      setIsGoogleSubmitting(false);
    }
  }

  return {
    form,
    onSubmit: form.handleSubmit(submit),
    googleAvailable,
    isGoogleSubmitting,
    signInWithGoogle,
  };
}
