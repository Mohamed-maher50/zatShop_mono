"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { components } from "@/lib";
import {
  dashboardBrandSchema,
  type DashboardBrandInput,
} from "../schemas/dashboard-brand.schema";

import {
  createBrandAction,
  updateBrandAction,
} from "../server/dashboard-brand.actions";

type Brand = components["schemas"]["Brand"];

export function useDashboardBrandForm(
  brand: Brand | undefined,
  onSuccess: () => void,
) {
  const t = useTranslations("brands.form");
  const queryClient = useQueryClient();
  const form = useForm<DashboardBrandInput>({
    resolver: zodResolver(dashboardBrandSchema),
    defaultValues: { name: brand?.name ?? "", image: undefined },
  });

  const createBrand = useMutation({
    mutationFn: async (values: DashboardBrandInput) => {
      const result = await createBrandAction(values);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["get", "/brands"] }),
  });
  const updateBrand = useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string;
      values: DashboardBrandInput;
    }) => {
      const result = await updateBrandAction(id, values);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: async (_result, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["get", "/brands"] }),
        queryClient.invalidateQueries({
          queryKey: ["get", "/brands/{id}", { params: { path: { id } } }],
        }),
        queryClient.invalidateQueries({ queryKey: ["get", "/products"] }),
        queryClient.invalidateQueries({ queryKey: ["get", "/products/{id}"] }),
      ]);
    },
  });

  useEffect(() => {
    form.reset({ name: brand?.name ?? "", image: undefined });
  }, [brand, form]);

  async function submit(values: DashboardBrandInput) {
    if (brand) {
      if (!brand._id) throw new Error(t("submitError"));
      await updateBrand.mutateAsync({ id: brand._id, values: values });
    } else {
      await createBrand.mutateAsync(values);
    }
    form.reset({ name: "", image: undefined });
    onSuccess();
  }

  async function onSubmit(values: DashboardBrandInput) {
    if (!brand && !values.image) {
      form.setError("image", { message: t("imageRequired") });
      return;
    }
    const submission = submit(values);
    toast.promise(submission, {
      loading: t("submitting"),
      success: brand ? t("updateSuccess") : t("success"),
      error: t("submitError"),
    });
    await submission.catch(() => {
      form.setError("root", { type: "server", message: t("submitError") });
    });
  }

  return { form, onSubmit: form.handleSubmit(onSubmit) };
}
