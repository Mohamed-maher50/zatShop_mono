"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import {
  dashboardSubcategorySchema,
  type DashboardSubcategoryInput,
} from "../schemas/dashboard-subcategory.schema";

import {
  createSubcategoryAction,
  updateSubcategoryAction,
} from "../server/dashboard-subcategory.actions";

type Subcategory = components["schemas"]["SubCategory"];

function formValues(subcategory?: Subcategory): DashboardSubcategoryInput {
  return {
    name: subcategory?.name ?? "",
    category:
      typeof subcategory?.category === "string"
        ? subcategory.category
        : (subcategory?.category._id ?? ""),
  };
}

export function useDashboardSubcategoryForm(
  subcategory: Subcategory | undefined,
  onSuccess: () => void,
) {
  const t = useTranslations("subcategories.form");
  const queryClient = useQueryClient();
  const categories = apiQuery.useQuery("get", "/categories", {
    params: { query: { limit: 100, page: 1 } },
  });
  const form = useForm<DashboardSubcategoryInput>({
    resolver: zodResolver(dashboardSubcategorySchema),
    defaultValues: formValues(subcategory),
  });

  const createSubcategory = useMutation({
    mutationFn: async (values: DashboardSubcategoryInput) => {
      const result = await createSubcategoryAction(values);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["get", "/subcategories"] }),
  });
  const updateSubcategory = useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string;
      values: DashboardSubcategoryInput;
    }) => {
      const result = await updateSubcategoryAction(id, values);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: async (_result, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["get", "/subcategories"] }),
        queryClient.invalidateQueries({
          queryKey: [
            "get",
            "/subcategories/{id}",
            { params: { path: { id } } },
          ],
        }),
        queryClient.invalidateQueries({ queryKey: ["get", "/products"] }),
        queryClient.invalidateQueries({ queryKey: ["get", "/products/{id}"] }),
      ]);
    },
  });

  useEffect(() => {
    form.reset(formValues(subcategory));
  }, [subcategory, form]);

  async function submit(values: DashboardSubcategoryInput) {
    if (subcategory) {
      if (!subcategory._id) throw new Error(t("submitError"));
      await updateSubcategory.mutateAsync({
        id: subcategory._id,
        values: values,
      });
    } else {
      await createSubcategory.mutateAsync(values);
    }
    form.reset(formValues());
    onSuccess();
  }

  async function onSubmit(values: DashboardSubcategoryInput) {
    const submission = submit(values);
    toast.promise(submission, {
      loading: t("submitting"),
      success: subcategory ? t("updateSuccess") : t("success"),
      error: t("submitError"),
    });
    await submission.catch(() => {
      form.setError("root", { type: "server", message: t("submitError") });
    });
  }

  return {
    categories: categories.data?.data ?? [],
    form,
    onSubmit: form.handleSubmit(onSubmit),
  };
}
