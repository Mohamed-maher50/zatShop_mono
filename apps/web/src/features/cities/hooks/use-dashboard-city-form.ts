"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import type { components } from "@/lib";
import { useRouter } from "@/lib/navigation";
import type { GovernmentOption } from "@/features/governments";
import {
  dashboardCitySchema,
  type DashboardCityInput,
} from "../schemas/dashboard-city.schema";

import {
  createCityAction,
  updateCityAction,
} from "../server/dashboard-city.actions";

type City = components["schemas"]["City"];

function governmentId(city?: City) {
  return typeof city?.government_id === "string"
    ? city.government_id
    : (city?.government_id._id ?? "");
}

function formValues(city?: City): DashboardCityInput {
  return {
    governmentId: governmentId(city),
    isActive: city?.isActive ?? true,
    name: city?.name ?? "",
  };
}

export function useDashboardCityForm(
  city: City | undefined,
  governments: GovernmentOption[],
  onSuccess: () => void,
) {
  const t = useTranslations("cities.form");
  const router = useRouter();
  const form = useForm<DashboardCityInput>({
    resolver: zodResolver(dashboardCitySchema),
    defaultValues: formValues(city),
  });

  const createCity = useMutation({
    mutationFn: async (values: DashboardCityInput) => {
      const result = await createCityAction(values);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: () => router.refresh(),
  });
  const updateCity = useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string;
      values: DashboardCityInput;
    }) => {
      const result = await updateCityAction(id, values);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: () => router.refresh(),
  });

  useEffect(() => {
    form.reset(formValues(city));
  }, [city, form]);

  async function submit(values: DashboardCityInput) {
    if (city) {
      if (!city._id) throw new Error(t("submitError"));
      await updateCity.mutateAsync({ id: city._id, values: values });
    } else {
      await createCity.mutateAsync(values);
    }
    form.reset(formValues());
    onSuccess();
  }

  async function onSubmit(values: DashboardCityInput) {
    const submission = submit(values);
    toast.promise(submission, {
      loading: t("submitting"),
      success: city ? t("updateSuccess") : t("success"),
      error: t("submitError"),
    });
    await submission.catch(() => {
      form.setError("root", { type: "server", message: t("submitError") });
    });
  }

  return {
    form,
    governments,
    onSubmit: form.handleSubmit(onSubmit),
  };
}
