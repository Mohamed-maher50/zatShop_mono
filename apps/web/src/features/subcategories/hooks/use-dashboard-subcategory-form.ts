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
import { dashboardSubcategorySchema, type DashboardSubcategoryInput } from "../schemas/dashboard-subcategory.schema";

type Subcategory = components["schemas"]["SubCategory"];

function formValues(subcategory?: Subcategory): DashboardSubcategoryInput {
  return {
    name: subcategory?.name ?? "",
    category: typeof subcategory?.category === "string"
      ? subcategory.category
      : subcategory?.category._id ?? "",
  };
}

export function useDashboardSubcategoryForm(subcategory: Subcategory | undefined, onSuccess: () => void) {
  const t = useTranslations("subcategories.form");
  const { accessToken } = useAccessToken();
  const queryClient = useQueryClient();
  const createSubcategory = apiQuery.useMutation("post", "/subcategories");
  const updateSubcategory = apiQuery.useMutation("put", "/subcategories/{id}");
  const categories = apiQuery.useQuery("get", "/categories", {
    params: { query: { limit: 100, page: 1 } },
  });
  const form = useForm<DashboardSubcategoryInput>({
    resolver: zodResolver(dashboardSubcategorySchema),
    defaultValues: formValues(subcategory),
  });

  useEffect(() => {
    form.reset(formValues(subcategory));
  }, [subcategory, form]);

  async function submit(values: DashboardSubcategoryInput) {
    if (!accessToken) throw new Error(t("authenticationRequired"));
    const body = { name: values.name, category: values.category };
    const headers = { Authorization: `Bearer ${accessToken}` };
    if (subcategory?._id) {
      await updateSubcategory.mutateAsync({
        body, headers, params: { path: { id: subcategory._id } },
      });
    } else {
      await createSubcategory.mutateAsync({ body, headers });
    }
    await queryClient.invalidateQueries({ queryKey: ["get", "/subcategories"] });
    form.reset(formValues());
    onSuccess();
  }

  async function onSubmit(values: DashboardSubcategoryInput) {
    const submission = submit(values);
    toast.promise(submission, {
      loading: t("submitting"),
      success: subcategory ? t("updateSuccess") : t("success"),
      error: (error) => error.message ?? t("submitError"),
    });
    await submission.catch(() => undefined);
  }

  return { categories: categories.data?.data ?? [], form, onSubmit: form.handleSubmit(onSubmit) };
}
