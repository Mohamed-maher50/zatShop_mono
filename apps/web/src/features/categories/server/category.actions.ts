"use server";

import "server-only";
import { categoryParamsSchema } from "@repo/zod";
import { getServerSession } from "next-auth";
import { updateTag } from "next/cache";

import { authOptions } from "@/features/auth/server";
import { dashboardCategorySchema } from "../schemas/dashboard-category.schema";
import {
  deleteCategory,
  saveCategory,
  storefrontCategoriesTag,
} from "./category.service";

type CategoryActionResult =
  | { ok: true }
  | {
      ok: false;
      code:
        | "AUTHENTICATION_REQUIRED"
        | "FORBIDDEN"
        | "VALIDATION_ERROR"
        | "REQUEST_FAILED";
    };

export async function saveCategoryAction(
  id: unknown,
  values: unknown,
): Promise<CategoryActionResult> {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken)
    return { ok: false, code: "AUTHENTICATION_REQUIRED" };
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    return { ok: false, code: "FORBIDDEN" };
  }

  const input = dashboardCategorySchema.safeParse(values);
  if (!input.success || (id === null && !input.data.image)) {
    return { ok: false, code: "VALIDATION_ERROR" };
  }

  const target = id === null ? null : categoryParamsSchema.safeParse({ id });
  if (target && !target.success) return { ok: false, code: "VALIDATION_ERROR" };
  if (
    !(await saveCategory(
      target?.data.id ?? null,
      input.data,
      session.accessToken,
    ))
  ) {
    return { ok: false, code: "REQUEST_FAILED" };
  }

  updateTag(storefrontCategoriesTag);
  return { ok: true };
}

export async function deleteCategoryAction(
  id: unknown,
): Promise<CategoryActionResult> {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken)
    return { ok: false, code: "AUTHENTICATION_REQUIRED" };
  if (session.user.role !== "admin") return { ok: false, code: "FORBIDDEN" };

  const target = categoryParamsSchema.safeParse({ id });
  if (!target.success) return { ok: false, code: "VALIDATION_ERROR" };
  if (!(await deleteCategory(target.data.id, session.accessToken))) {
    return { ok: false, code: "REQUEST_FAILED" };
  }

  updateTag(storefrontCategoriesTag);
  return { ok: true };
}
