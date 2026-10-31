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
import { dashboardCouponSchema, type DashboardCouponInput } from "../schemas/dashboard-coupon.schema";

type Coupon = components["schemas"]["Coupon"];

function formValues(coupon?: Coupon): DashboardCouponInput {
  const expire = coupon?.expire ? new Date(coupon.expire) : null;
  const localExpire = expire
    ? new Date(expire.getTime() - expire.getTimezoneOffset() * 60_000)
        .toISOString()
        .slice(0, 16)
    : "";
  return {
    active: coupon?.active ?? true,
    discount: coupon?.discount ?? 1,
    expire: localExpire,
    name: coupon?.name ?? "",
  };
}

export function useDashboardCouponForm(coupon: Coupon | undefined, onSuccess: () => void) {
  const t = useTranslations("coupons.form");
  const { accessToken } = useAccessToken();
  const queryClient = useQueryClient();
  const createCoupon = apiQuery.useMutation("post", "/coupons");
  const updateCoupon = apiQuery.useMutation("put", "/coupons/{id}");
  const form = useForm<DashboardCouponInput>({
    resolver: zodResolver(dashboardCouponSchema),
    defaultValues: formValues(coupon),
  });

  useEffect(() => {
    form.reset(formValues(coupon));
  }, [coupon, form]);

  async function submit(values: DashboardCouponInput) {
    if (!accessToken) throw new Error(t("authenticationRequired"));
    const body = {
      active: values.active,
      discount: values.discount,
      expire: new Date(values.expire).toISOString(),
      name: values.name,
    };
    const headers = { Authorization: `Bearer ${accessToken}` };
    if (coupon?._id) {
      await updateCoupon.mutateAsync({
        body,
        headers,
        params: { path: { id: coupon._id } },
      });
    } else {
      await createCoupon.mutateAsync({ body, headers });
    }
    await queryClient.invalidateQueries({ queryKey: ["get", "/coupons"] });
    form.reset(formValues());
    onSuccess();
  }

  async function onSubmit(values: DashboardCouponInput) {
    const submission = submit(values);
    toast.promise(submission, {
      loading: t("submitting"),
      success: coupon ? t("updateSuccess") : t("success"),
      error: (error) => error.message ?? t("submitError"),
    });
    await submission.catch(() => undefined);
  }

  return { form, onSubmit: form.handleSubmit(onSubmit) };
}
