"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { baseUrl } from "@/constants/api";
import {
  dashboardCouponSchema,
  type DashboardCouponInput,
} from "../schemas/dashboard-coupon.schema";

const couponEndpoint = `${baseUrl.replace(/\/$/, "")}/coupons`;

type SessionWithAccessToken = { accessToken?: string };

const defaultValues: DashboardCouponInput = {
  active: true,
  discount: 1,
  expire: "",
  name: "",
  type: "percentage",
};

export function useDashboardCouponForm(onSuccess: () => void) {
  const router = useRouter();
  const t = useTranslations("coupons.form");
  const { data: session } = useSession();
  const form = useForm<DashboardCouponInput>({
    resolver: zodResolver(dashboardCouponSchema),
    defaultValues,
  });

  async function submit(values: DashboardCouponInput) {
    const accessToken = (session as SessionWithAccessToken | null)?.accessToken;

    if (!accessToken) {
      throw new Error(t("authenticationRequired"));
    }

    const response = await fetch(couponEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        active: values.active,
        discount: values.discount,
        expire: new Date(values.expire).toISOString(),
        name: values.name,
        type: values.type,
      }),
    });
    const payload = await response.json().catch(() => undefined);

    if (!response.ok) {
      throw new Error(payload?.message ?? t("submitError"));
    }

    form.reset(defaultValues);
    router.refresh();
    onSuccess();
  }

  function onSubmit(values: DashboardCouponInput) {
    toast.promise(submit(values), {
      loading: t("submitting"),
      success: t("success"),
      error: (error) => error.message ?? t("submitError"),
    });
  }

  return { form, onSubmit: form.handleSubmit(onSubmit) };
}
