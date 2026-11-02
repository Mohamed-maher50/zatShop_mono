"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import {
  dashboardGovernmentSchema,
  type DashboardGovernmentInput,
} from "../schemas/dashboard-government.schema";

type Government = components["schemas"]["Governorate"];

function formValues(government?: Government): DashboardGovernmentInput {
  return {
    code: government?.code ?? "",
    name: government?.name ?? "",
    shappingPrice: government?.shappingPrice ?? 5,
  };
}

export function useDashboardGovernmentForm(
  government: Government | undefined,
  onSuccess: () => void,
) {
  const t = useTranslations("governments.form");
  const queryClient = useQueryClient();
  const createGovernment = apiQuery.useMutation("post", "/governments");
  const updateGovernment = apiQuery.useMutation("put", "/governments/{id}");
  const form = useForm<DashboardGovernmentInput>({
    resolver: zodResolver(dashboardGovernmentSchema),
    defaultValues: formValues(government),
  });

  useEffect(() => {
    form.reset(formValues(government));
  }, [form, government]);

  async function submit(values: DashboardGovernmentInput) {
    const body = {
      code: values.code || undefined,
      name: values.name,
      shappingPrice: values.shappingPrice,
    };
    if (government?._id) {
      await updateGovernment.mutateAsync({
        body,
        params: { path: { id: government._id } },
      });
    } else {
      await createGovernment.mutateAsync({ body });
    }
    await queryClient.invalidateQueries({ queryKey: ["get", "/governments"] });
    form.reset(formValues());
    onSuccess();
  }

  async function onSubmit(values: DashboardGovernmentInput) {
    const submission = submit(values);
    toast.promise(submission, {
      loading: t("submitting"),
      success: government ? t("updateSuccess") : t("success"),
      error: (error) => error.message ?? t("submitError"),
    });
    await submission.catch(() => undefined);
  }

  return { form, onSubmit: form.handleSubmit(onSubmit) };
}
