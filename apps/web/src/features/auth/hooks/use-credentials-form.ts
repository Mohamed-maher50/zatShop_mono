"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { getPathname, useRouter } from "@/lib/navigation";
import type { LoginFormValues } from "@repo/zod";
import { loginSchema } from "@repo/zod";

export function useCredentialsForm(destination: "shop" | "dashboard") {
  const router = useRouter();
  const locale = useLocale();
  const requestedReturn = useSearchParams().get("callbackUrl");
  const t = useTranslations("auth");
  // const [googleAvailable] = useState(false);
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // useEffect(() => {
  //   getProviders()
  //     .then((providers) => setGoogleAvailable(Boolean(providers?.google)))
  //     .catch(() => setGoogleAvailable(false));
  // }, []);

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
    try {
      const destinationPath =
        requestedReturn === "/checkout" ? "/checkout" : "/";
      await signIn("google", {
        callbackUrl: getPathname({ href: destinationPath, locale }),
      });
    } catch {
      toast.error(t("requestFailed"));
    }
  }

  return {
    form,
    onSubmit: form.handleSubmit(submit),
    // googleAvailable,
    signInWithGoogle,
  };
}
