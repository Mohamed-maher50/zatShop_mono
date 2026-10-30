"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { baseUrl } from "@/constants/api";
import {
  dashboardCategorySchema,
  type DashboardCategoryInput,
} from "../schemas/dashboard-category.schema";

const categoryEndpoint = `${baseUrl.replace(/\/$/, "")}/categories`;

type SessionWithAccessToken = { accessToken?: string };

export function useDashboardCategoryForm(onSuccess: () => void) {
  const router = useRouter();
  const t = useTranslations("categories.form");
  const { data: session } = useSession();
  const form = useForm<DashboardCategoryInput>({
    resolver: zodResolver(dashboardCategorySchema),
    defaultValues: { name: undefined, image: undefined },
  });

  async function submit(values: DashboardCategoryInput) {
    const accessToken = (session as SessionWithAccessToken | null)?.accessToken;

    if (!accessToken) {
      throw new Error(t("authenticationRequired"));
    }

    const formData = new FormData();
    formData.set("name", values.name);
    formData.set("image", values.image);

    const response = await fetch(categoryEndpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` },
      body: formData,
    });
    const payload = await response.json().catch(() => undefined);

    if (!response.ok) {
      throw new Error(payload?.message ?? t("submitError"));
    }

    form.reset();
    router.refresh();
    onSuccess();
  }

  function onSubmit(values: DashboardCategoryInput) {
    toast.promise(submit(values), {
      loading: t("submitting"),
      success: t("success"),
      error: (error) => error.message ?? t("submitError"),
    });
  }

  return { form, onSubmit: form.handleSubmit(onSubmit) };
}
