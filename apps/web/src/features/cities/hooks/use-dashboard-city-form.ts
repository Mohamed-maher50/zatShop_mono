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
  dashboardCitySchema,
  type DashboardCityInput,
} from "../schemas/dashboard-city.schema";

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
  onSuccess: () => void,
) {
  const t = useTranslations("cities.form");
  const queryClient = useQueryClient();
  const createCity = apiQuery.useMutation("post", "/cities");
  const updateCity = apiQuery.useMutation("put", "/cities/{id}");
  const governments = apiQuery.useQuery("get", "/governments", {
    params: { query: { limit: 100, page: 1 } },
  });
  const form = useForm<DashboardCityInput>({
    resolver: zodResolver(dashboardCitySchema),
    defaultValues: formValues(city),
  });

  useEffect(() => {
    form.reset(formValues(city));
  }, [city, form]);

  async function submit(values: DashboardCityInput) {
    const body = {
      government_id: values.governmentId,
      isActive: values.isActive,
      name: values.name,
    };
    if (city?._id) {
      await updateCity.mutateAsync({
        body,
        params: { path: { id: city._id } },
      });
    } else {
      await createCity.mutateAsync({ body });
    }
    await queryClient.invalidateQueries({ queryKey: ["get", "/cities"] });
    form.reset(formValues());
    onSuccess();
  }

  async function onSubmit(values: DashboardCityInput) {
    const submission = submit(values);
    toast.promise(submission, {
      loading: t("submitting"),
      success: city ? t("updateSuccess") : t("success"),
      error: (error) => error.message ?? t("submitError"),
    });
    await submission.catch(() => undefined);
  }

  return {
    form,
    governments: governments.data?.data ?? [],
    onSubmit: form.handleSubmit(onSubmit),
  };
}
