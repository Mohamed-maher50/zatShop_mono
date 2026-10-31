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
import { dashboardBrandSchema, type DashboardBrandInput } from "../schemas/dashboard-brand.schema";

type Brand = components["schemas"]["Brand"];

export function useDashboardBrandForm(brand: Brand | undefined, onSuccess: () => void) {
  const t = useTranslations("brands.form");
  const { accessToken } = useAccessToken();
  const queryClient = useQueryClient();
  const createBrand = apiQuery.useMutation("post", "/brands");
  const updateBrand = apiQuery.useMutation("put", "/brands/{id}");
  const form = useForm<DashboardBrandInput>({
    resolver: zodResolver(dashboardBrandSchema),
    defaultValues: { name: brand?.name ?? "", image: undefined },
  });

  useEffect(() => {
    form.reset({ name: brand?.name ?? "", image: undefined });
  }, [brand, form]);

  async function submit(values: DashboardBrandInput) {
    if (!accessToken) throw new Error(t("authenticationRequired"));
    const data = new FormData();
    data.set("name", values.name);
    if (values.image) data.set("image", values.image);
    const headers = { Authorization: `Bearer ${accessToken}` };
    // OpenAPI represents binary files as strings; bodySerializer sends the File as multipart.
    const body = { name: values.name, image: values.image?.name };
    if (brand?._id) {
      await updateBrand.mutateAsync({
        body, bodySerializer: () => data, headers,
        params: { path: { id: brand._id } },
      });
    } else {
      await createBrand.mutateAsync({ body, bodySerializer: () => data, headers });
    }
    await queryClient.invalidateQueries({ queryKey: ["get", "/brands"] });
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
      error: (error) => error.message ?? t("submitError"),
    });
    await submission.catch(() => undefined);
  }

  return { form, onSubmit: form.handleSubmit(onSubmit) };
}
