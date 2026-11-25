"use server";

import "server-only";

import { governmentParamsSchema } from "@repo/zod";
import { getServerSession } from "next-auth";
import { updateTag } from "next/cache";

import { authOptions } from "@/features/auth/server";
import { cityCacheTags } from "@/features/cities/server";
import { apiClient } from "@/lib";
import { dashboardGovernmentSchema } from "../schemas/dashboard-government.schema";
import { governmentCacheTags } from "./governments.queries";

const governmentActionSchema = dashboardGovernmentSchema.extend({
  code: dashboardGovernmentSchema.shape.code.default(""),
});

export async function createGovernmentAction(values: unknown) {
  const input = governmentActionSchema.safeParse(values);
  if (!input.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    return { ok: false };
  }

  try {
    const { code, name, shappingPrice } = input.data;
    const { response } = await apiClient.POST("/governments", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      body: { code: code || undefined, name, shappingPrice },
    });
    if (!response.ok) return { ok: false };

    updateTag(governmentCacheTags.list);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function updateGovernmentAction(id: unknown, values: unknown) {
  const target = governmentParamsSchema.safeParse({ id });
  const input = governmentActionSchema.safeParse(values);
  if (!target.success || !input.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    return { ok: false };
  }

  try {
    const { code, name, shappingPrice } = input.data;
    const { response } = await apiClient.PUT("/governments/{id}", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      params: { path: { id: target.data.id } },
      body: { code: code || undefined, name, shappingPrice },
    });
    if (!response.ok) return { ok: false };
    updateTag(governmentCacheTags.list);
    updateTag(cityCacheTags.list);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function deleteGovernmentAction(id: unknown) {
  const target = governmentParamsSchema.safeParse({ id });
  if (!target.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    return { ok: false };
  }

  try {
    const { response } = await apiClient.DELETE("/governments/{id}", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      params: { path: { id: target.data.id } },
    });
    if (!response.ok) return { ok: false };

    updateTag(governmentCacheTags.list);
    updateTag(cityCacheTags.list);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
