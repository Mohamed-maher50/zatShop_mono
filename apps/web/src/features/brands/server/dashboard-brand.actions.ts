"use server";

import "server-only";

import { brandParamsSchema } from "@repo/zod";
import { getServerSession } from "next-auth";

import { authOptions } from "@/features/auth/server";
import { apiClient } from "@/lib";
import { dashboardBrandSchema } from "../schemas/dashboard-brand.schema";

export async function createBrandAction(values: unknown) {
  const input = dashboardBrandSchema.safeParse(values);
  if (!input.success || !input.data.image) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    return { ok: false };
  }

  const { name, image } = input.data;
  const formData = new FormData();
  formData.set("name", name);
  formData.set("image", image);

  try {
    const { response } = await apiClient.POST("/brands", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      body: { name, image: image.name },
      bodySerializer: () => formData,
    });
    return { ok: response.ok };
  } catch {
    return { ok: false };
  }
}

export async function updateBrandAction(id: unknown, values: unknown) {
  const target = brandParamsSchema.safeParse({ id });
  const input = dashboardBrandSchema.safeParse(values);
  if (!target.success || !input.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    return { ok: false };
  }

  const { name, image } = input.data;
  const formData = new FormData();
  formData.set("name", name);
  if (image) formData.set("image", image);

  try {
    const { response } = await apiClient.PUT("/brands/{id}", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      params: { path: { id: target.data.id } },
      body: { name, image: image?.name },
      bodySerializer: () => formData,
    });
    return { ok: response.ok };
  } catch {
    return { ok: false };
  }
}

export async function deleteBrandAction(id: unknown) {
  const target = brandParamsSchema.safeParse({ id });
  if (!target.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin") {
    return { ok: false };
  }

  try {
    const { response } = await apiClient.DELETE("/brands/{id}", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      params: { path: { id: target.data.id } },
    });
    return { ok: response.ok };
  } catch {
    return { ok: false };
  }
}
