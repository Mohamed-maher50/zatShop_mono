"use server";

import "server-only";

import { cityParamsSchema } from "@repo/zod";
import { getServerSession } from "next-auth";
import { updateTag } from "next/cache";

import { authOptions } from "@/features/auth/server";
import { apiClient } from "@/lib";
import { dashboardCitySchema } from "../schemas/dashboard-city.schema";
import { cityCacheTags } from "./cities.queries";

export async function createCityAction(values: unknown) {
  const input = dashboardCitySchema.safeParse(values);
  if (!input.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    return { ok: false };
  }

  const { governmentId, isActive, name } = input.data;

  try {
    const { response } = await apiClient.POST("/cities", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      body: { government_id: governmentId, isActive, name },
    });
    if (!response.ok) return { ok: false };
    updateTag(cityCacheTags.list);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function updateCityAction(id: unknown, values: unknown) {
  const target = cityParamsSchema.safeParse({ id });
  const input = dashboardCitySchema.safeParse(values);
  if (!target.success || !input.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    return { ok: false };
  }

  const { governmentId, isActive, name } = input.data;

  try {
    const { response } = await apiClient.PUT("/cities/{id}", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      params: { path: { id: target.data.id } },
      body: { government_id: governmentId, isActive, name },
    });
    if (!response.ok) return { ok: false };
    updateTag(cityCacheTags.list);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function deleteCityAction(id: unknown) {
  const target = cityParamsSchema.safeParse({ id });
  if (!target.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    return { ok: false };
  }

  try {
    const { response } = await apiClient.DELETE("/cities/{id}", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      params: { path: { id: target.data.id } },
    });
    if (!response.ok) return { ok: false };
    updateTag(cityCacheTags.list);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
