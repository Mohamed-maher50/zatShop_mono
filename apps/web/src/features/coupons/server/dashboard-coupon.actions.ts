"use server";

import "server-only";

import { couponParamsSchema } from "@repo/zod";
import { getServerSession } from "next-auth";

import { authOptions } from "@/features/auth/server";
import { apiClient } from "@/lib";
import { dashboardCouponSchema } from "../schemas/dashboard-coupon.schema";

export async function createCouponAction(values: unknown) {
  const input = dashboardCouponSchema.safeParse(values);
  if (!input.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    return { ok: false };
  }

  const { active, discount, expire, name, type } = input.data;

  try {
    const { response } = await apiClient.POST("/coupons", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      body: { active, discount, expire, name, type },
    });
    return { ok: response.ok };
  } catch {
    return { ok: false };
  }
}

export async function updateCouponAction(id: unknown, values: unknown) {
  const target = couponParamsSchema.safeParse({ id });
  const input = dashboardCouponSchema.safeParse(values);
  if (!target.success || !input.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    return { ok: false };
  }

  const { active, discount, expire, name, type } = input.data;

  try {
    const { response } = await apiClient.PUT("/coupons/{id}", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      params: { path: { id: target.data.id } },
      body: { active, discount, expire, name, type },
    });
    return { ok: response.ok };
  } catch {
    return { ok: false };
  }
}

export async function deleteCouponAction(id: unknown) {
  const target = couponParamsSchema.safeParse({ id });
  if (!target.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    return { ok: false };
  }

  try {
    const { response } = await apiClient.DELETE("/coupons/{id}", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      params: { path: { id: target.data.id } },
    });
    return { ok: response.ok };
  } catch {
    return { ok: false };
  }
}
