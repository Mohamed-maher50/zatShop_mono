"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { components } from "@/lib";
import { dashboardCategorySchema, type DashboardCategoryInput } from "../schemas/dashboard-category.schema";

import { saveCategoryAction } from "../server/category.actions";

type Category = components["schemas"]["Category"];

export function useDashboardCategoryForm(category: Category | undefined, onSuccess: () => void) {
  const t = useTranslations("categories.form");
  const queryClient = useQueryClient();
  const form = useForm<DashboardCategoryInput>({
    resolver: zodResolver(dashboardCategorySchema),
    defaultValues: { name: category?.name ?? "", image: undefined },
  });

  useEffect(() => {
    form.reset({ name: category?.name ?? "", image: undefined });
  }, [category, form]);

  async function submit(values: DashboardCategoryInput) {
    if (category && !category._id) throw new Error(t("submitError"));
    const result = await saveCategoryAction(category?._id ?? null, values);
    if (!result.ok) throw new Error(t("submitError"));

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
