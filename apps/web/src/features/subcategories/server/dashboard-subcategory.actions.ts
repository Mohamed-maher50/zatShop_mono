"use server";

import "server-only";

import { subcategoryParamsSchema } from "@repo/zod";
import { getServerSession } from "next-auth";

import { authOptions } from "@/features/auth/server";
import { apiClient } from "@/lib";
import { dashboardSubcategorySchema } from "../schemas/dashboard-subcategory.schema";

export async function createSubcategoryAction(values: unknown) {
  const input = dashboardSubcategorySchema.safeParse(values);
  if (!input.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    return { ok: false };
  }

  const { name, category } = input.data;

  try {
    const { response } = await apiClient.POST("/subcategories", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      body: { name, category },
    });
    return { ok: response.ok };
  } catch {
    return { ok: false };
  }
}

export async function updateSubcategoryAction(id: unknown, values: unknown) {
  const target = subcategoryParamsSchema.safeParse({ id });
  const input = dashboardSubcategorySchema.safeParse(values);
  if (!target.success || !input.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    return { ok: false };
  }

  const { name, category } = input.data;

  try {
    const { response } = await apiClient.PUT("/subcategories/{id}", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      params: { path: { id: target.data.id } },
      body: { name, category },
    });
    return { ok: response.ok };
  } catch {
    return { ok: false };
  }
}

export async function deleteSubcategoryAction(id: unknown) {
  const target = subcategoryParamsSchema.safeParse({ id });
  if (!target.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin") {
    return { ok: false };
  }

  try {
    const { response } = await apiClient.DELETE("/subcategories/{id}", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      params: { path: { id: target.data.id } },
    });
    return { ok: response.ok };
  } catch {
    return { ok: false };
  }
}
