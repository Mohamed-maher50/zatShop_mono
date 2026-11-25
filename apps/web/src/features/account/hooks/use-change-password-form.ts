"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { signIn, signOut } from "next-auth/react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { userPasswordChangeSchema } from "@repo/zod";
import type { UserPasswordChangeInput } from "@repo/zod";

import { apiClient } from "@/lib";
import { useRouter } from "@/lib/navigation";

export function useChangePasswordForm(email: string) {
  const t = useTranslations("account.profile");
  const router = useRouter();
  const form = useForm<UserPasswordChangeInput>({
    resolver: zodResolver(userPasswordChangeSchema),
    defaultValues: {
      currentPassword: "",
      password: "",
      passwordConfirm: "",
    },
  });

  async function submit(values: UserPasswordChangeInput) {
    let passwordChanged = false;
    try {
      const { error, response } = await apiClient.PUT(
        "/users/changeMyPassword",
        {
          body: {
            currentPassword: values.currentPassword,
            password: values.password,
            passwordConfirm: values.passwordConfirm,
          },
        },
      );

      if (error || !response.ok) {
        if (response.status === 400) {
          form.setError("currentPassword", {
            message: t("incorrectCurrentPassword"),
          });
        } else {
          toast.error(t("passwordChangeError"));
        }
        return;
      }
      passwordChanged = true;

      // Changing the password invalidates the JWT in the existing session.
      const result = await signIn("credentials", {
        email,
        password: values.password,
        redirect: false,
      });
      form.reset();
      if (!result?.ok || result.error) {
        await signOut({ redirect: false });
        toast.error(t("passwordChangedSignInAgain"));
        router.replace("/auth/signin");
        return;
      }

      toast.success(t("passwordChangeSuccess"));
      router.refresh();
    } catch {
      if (passwordChanged) {
        await signOut({ redirect: false });
        toast.error(t("passwordChangedSignInAgain"));
        router.replace("/auth/signin");
      } else {
        toast.error(t("passwordChangeError"));
      }
    }
  }

  return { form, onSubmit: form.handleSubmit(submit) };
}
