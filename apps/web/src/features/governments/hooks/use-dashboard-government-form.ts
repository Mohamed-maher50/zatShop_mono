"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import type { components } from "@/lib";
import {
  dashboardGovernmentSchema,
  type DashboardGovernmentInput,
} from "../schemas/dashboard-government.schema";
import {
  createGovernmentAction,
  updateGovernmentAction,
} from "../server/dashboard-government.actions";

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
  const form = useForm<DashboardGovernmentInput>({
    resolver: zodResolver(dashboardGovernmentSchema),
    defaultValues: formValues(government),
  });
  const createGovernment = useMutation({
    mutationFn: async (values: DashboardGovernmentInput) => {
      const result = await createGovernmentAction(values);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["get", "/governments"] }),
  });
  const updateGovernment = useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string;
      values: DashboardGovernmentInput;
    }) => {
      const result = await updateGovernmentAction(id, values);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: async (_result, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["get", "/governments"] }),
        queryClient.invalidateQueries({ queryKey: ["get", "/cities"] }),
        queryClient.invalidateQueries({
          queryKey: ["get", "/governments/{id}", { params: { path: { id } } }],
        }),
      ]);
    },
  });

  useEffect(() => {
    form.reset(formValues(government));
  }, [form, government]);

  async function submit(values: DashboardGovernmentInput) {
    if (government) {
      await updateGovernment.mutateAsync({
        id: government._id,
        values,
      });
    } else {
      await createGovernment.mutateAsync(values);
    }
    form.reset(formValues());
    onSuccess();
  }

  async function onSubmit(values: DashboardGovernmentInput) {
    const submission = submit(values);
    toast.promise(submission, {
      loading: t("submitting"),
      success: government ? t("updateSuccess") : t("success"),
      error: t("submitError"),
    });
    await submission.catch(() => {
      form.setError("root", { type: "server", message: t("submitError") });
    });
  }

  return { form, onSubmit: form.handleSubmit(onSubmit) };
}
