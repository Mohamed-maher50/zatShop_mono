"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { components } from "@/lib";
import {
  dashboardCategorySchema,
  type DashboardCategoryInput,
} from "../schemas/dashboard-category.schema";

import {
  createCategoryAction,
  updateCategoryAction,
} from "../server/category.actions";

type Category = components["schemas"]["Category"];

export function useDashboardCategoryForm(
  category: Category | undefined,
  onSuccess: () => void,
) {
  const t = useTranslations("categories.form");
  const queryClient = useQueryClient();
  const form = useForm<DashboardCategoryInput>({
    resolver: zodResolver(dashboardCategorySchema),
    defaultValues: { name: category?.name ?? "", image: undefined },
  });

  const createCategory = useMutation({
    mutationFn: async (values: DashboardCategoryInput) => {
      const result = await createCategoryAction(values);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["get", "/categories"] }),
  });
  const updateCategory = useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string;
      values: DashboardCategoryInput;
    }) => {
      const result = await updateCategoryAction(id, values);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: async (_result, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["get", "/categories"] }),
        queryClient.invalidateQueries({
          queryKey: ["get", "/categories/{id}", { params: { path: { id } } }],
        }),
        queryClient.invalidateQueries({ queryKey: ["get", "/subcategories"] }),
        queryClient.invalidateQueries({ queryKey: ["get", "/products"] }),
        queryClient.invalidateQueries({ queryKey: ["get", "/products/{id}"] }),
      ]);
    },
  });

  useEffect(() => {
    form.reset({ name: category?.name ?? "", image: undefined });
  }, [category, form]);

  async function submit(values: DashboardCategoryInput) {
    if (category) {
      if (!category._id) throw new Error(t("submitError"));
      await updateCategory.mutateAsync({ id: category._id, values: values });
    } else {
      await createCategory.mutateAsync(values);
    }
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
      error: t("submitError"),
    });
    await submission.catch(() => {
      form.setError("root", { type: "server", message: t("submitError") });
    });
  }

  return { form, onSubmit: form.handleSubmit(onSubmit) };
}
