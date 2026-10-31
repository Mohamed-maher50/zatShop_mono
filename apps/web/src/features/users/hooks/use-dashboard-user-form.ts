"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAccessToken } from "@/features/auth";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import { dashboardUserSchema, type DashboardUserInput } from "../schemas/dashboard-user.schema";

type User = components["schemas"]["User"];

function formValues(user?: User): DashboardUserInput {
  return {
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    role: user?.role ?? "user",
    password: "",
    passwordConfirm: "",
  };
}

export function useDashboardUserForm(user: User | undefined, onSuccess: () => void) {
  const t = useTranslations("users.form");
  const { accessToken } = useAccessToken();
  const queryClient = useQueryClient();
  const createUser = apiQuery.useMutation("post", "/users");
  const updateUser = apiQuery.useMutation("put", "/users/{id}");
  const form = useForm<DashboardUserInput>({
    resolver: zodResolver(dashboardUserSchema),
    defaultValues: formValues(user),
  });

  useEffect(() => {
    form.reset(formValues(user));
  }, [user, form]);

  async function submit(values: DashboardUserInput) {
    if (!accessToken) throw new Error(t("authenticationRequired"));
    const headers = { Authorization: `Bearer ${accessToken}` };
    if (user?._id) {
      await updateUser.mutateAsync({
        body: {
          name: values.name,
          email: values.email,
          phone: values.phone || undefined,
          role: values.role,
        },
        headers,
        params: { path: { id: user._id } },
      });
    } else {
      await createUser.mutateAsync({
        body: {
          name: values.name,
          email: values.email,
          phone: values.phone || undefined,
          role: values.role,
          password: values.password,
          passwordConfirm: values.passwordConfirm,
        },
        headers,
      });
    }
    await queryClient.invalidateQueries({ queryKey: ["get", "/users"] });
    form.reset(formValues());
    onSuccess();
  }

  async function onSubmit(values: DashboardUserInput) {
    if (!user && values.password.length < 8) {
      form.setError("password", { message: t("passwordRequired") });
      return;
    }
    const submission = submit(values);
    toast.promise(submission, {
      loading: t("submitting"),
      success: user ? t("updateSuccess") : t("success"),
      error: (error) => error.message ?? t("submitError"),
    });
    await submission.catch(() => undefined);
  }

  return { form, onSubmit: form.handleSubmit(onSubmit) };
}
