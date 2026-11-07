"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { components } from "@/lib";
import {
  dashboardCouponSchema,
  type DashboardCouponInput,
} from "../schemas/dashboard-coupon.schema";

import {
  createCouponAction,
  updateCouponAction,
} from "../server/dashboard-coupon.actions";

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
    type: coupon?.type ?? "percentage",
  };
}

export function useDashboardCouponForm(
  coupon: Coupon | undefined,
  onSuccess: () => void,
) {
  const t = useTranslations("coupons.form");
  const queryClient = useQueryClient();
  const form = useForm<DashboardCouponInput>({
    resolver: zodResolver(dashboardCouponSchema),
    defaultValues: formValues(coupon),
  });

  const createCoupon = useMutation({
    mutationFn: async (values: DashboardCouponInput) => {
      const result = await createCouponAction(values);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["get", "/coupons"] }),
  });
  const updateCoupon = useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string;
      values: DashboardCouponInput;
    }) => {
      const result = await updateCouponAction(id, values);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: async (_result, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["get", "/coupons"] }),
        queryClient.invalidateQueries({
          queryKey: ["get", "/coupons/{id}", { params: { path: { id } } }],
        }),
      ]);
    },
  });

  useEffect(() => {
    form.reset(formValues(coupon));
  }, [coupon, form]);

  async function submit(values: DashboardCouponInput) {
    const input = {
      active: values.active,
      discount: values.discount,
      expire: new Date(values.expire).toISOString(),
      name: values.name,
      type: values.type,
    };
    if (coupon) {
      if (!coupon._id) throw new Error(t("submitError"));
      await updateCoupon.mutateAsync({ id: coupon._id, values: input });
    } else {
      await createCoupon.mutateAsync(input);
    }
    form.reset(formValues());
    onSuccess();
  }

  async function onSubmit(values: DashboardCouponInput) {
    const submission = submit(values);
    toast.promise(submission, {
      loading: t("submitting"),
      success: coupon ? t("updateSuccess") : t("success"),
      error: t("submitError"),
    });
    await submission.catch(() => {
      form.setError("root", { type: "server", message: t("submitError") });
    });
  }

  return { form, onSubmit: form.handleSubmit(onSubmit) };
}
