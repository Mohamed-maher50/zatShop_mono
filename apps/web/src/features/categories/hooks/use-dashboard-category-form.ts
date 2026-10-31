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
import { dashboardCategorySchema, type DashboardCategoryInput } from "../schemas/dashboard-category.schema";

type Category = components["schemas"]["Category"];

export function useDashboardCategoryForm(category: Category | undefined, onSuccess: () => void) {
  const t = useTranslations("categories.form");
  const { accessToken } = useAccessToken();
  const queryClient = useQueryClient();
  const createCategory = apiQuery.useMutation("post", "/categories");
  const updateCategory = apiQuery.useMutation("put", "/categories/{id}");
  const form = useForm<DashboardCategoryInput>({
    resolver: zodResolver(dashboardCategorySchema),
    defaultValues: { name: category?.name ?? "", image: undefined },
  });

  useEffect(() => {
    form.reset({ name: category?.name ?? "", image: undefined });
  }, [category, form]);

  async function submit(values: DashboardCategoryInput) {
    if (!accessToken) throw new Error(t("authenticationRequired"));
    const data = new FormData();
    data.set("name", values.name);
    if (values.image) data.set("image", values.image);
    const headers = { Authorization: `Bearer ${accessToken}` };
    // OpenAPI represents binary files as strings; bodySerializer sends the File as multipart.
    const body = { name: values.name, image: values.image?.name };
    if (category?._id) {
      await updateCategory.mutateAsync({
        body, bodySerializer: () => data, headers,
        params: { path: { id: category._id } },
      });
    } else {
      await createCategory.mutateAsync({ body, bodySerializer: () => data, headers });
    }
    await queryClient.invalidateQueries({ queryKey: ["get", "/categories"] });
    form.reset({ name: "", image: undefined });
    onSuccess();
  }

  async function onSubmit(values: DashboardCategoryInput) {
    if (!category && !values.image) {
      form.setError("image", { message: t("imageRequired") });
      return;
    }
    const submission = submit(values);
    toast.promise(submission, {
      loading: t("submitting"),
      success: category ? t("updateSuccess") : t("success"),
      error: (error) => error.message ?? t("submitError"),
    });
    await submission.catch(() => undefined);
  }

  return { form, onSubmit: form.handleSubmit(onSubmit) };
}
