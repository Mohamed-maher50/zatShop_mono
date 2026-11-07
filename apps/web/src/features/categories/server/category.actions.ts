"use server";

import "server-only";

import { categoryParamsSchema } from "@repo/zod";
import { getServerSession } from "next-auth";
import { updateTag } from "next/cache";

import { authOptions } from "@/features/auth/server";
import { apiClient } from "@/lib";
import { dashboardCategorySchema } from "../schemas/dashboard-category.schema";
import { storefrontCategoriesTag } from "./category.service";

export async function createCategoryAction(values: unknown) {
  const input = dashboardCategorySchema.safeParse(values);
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
    const { response } = await apiClient.POST("/categories", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      body: { name, image: image.name },
      bodySerializer: () => formData,
    });
    if (!response.ok) return { ok: false };
  } catch {
    return { ok: false };
  }

  try {
    updateTag(storefrontCategoriesTag);
  } catch {
    console.error(
      "Could not refresh the storefront categories cache after create.",
    );
  }
  return { ok: true };
}

export async function updateCategoryAction(id: unknown, values: unknown) {
  const target = categoryParamsSchema.safeParse({ id });
  const input = dashboardCategorySchema.safeParse(values);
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
    const { response } = await apiClient.PUT("/categories/{id}", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      params: { path: { id: target.data.id } },
      body: { name, image: image?.name },
      bodySerializer: () => formData,
    });
    if (!response.ok) return { ok: false };
  } catch {
    return { ok: false };
  }

  try {
    updateTag(storefrontCategoriesTag);
  } catch {
    console.error(
      "Could not refresh the storefront categories cache after update.",
    );
  }
  return { ok: true };
}

export async function deleteCategoryAction(id: unknown) {
  const target = categoryParamsSchema.safeParse({ id });
  if (!target.success) return { ok: false };

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return { ok: false };
  if (session.user.role !== "admin") {
    return { ok: false };
  }

  try {
    const { response } = await apiClient.DELETE("/categories/{id}", {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      params: { path: { id: target.data.id } },
    });
    if (!response.ok) return { ok: false };
  } catch {
    return { ok: false };
  }

  try {
    updateTag(storefrontCategoriesTag);
  } catch {
    console.error(
      "Could not refresh the storefront categories cache after delete.",
    );
  }
  return { ok: true };
}
