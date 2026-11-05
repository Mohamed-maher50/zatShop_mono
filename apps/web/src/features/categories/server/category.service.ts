import "server-only";

import { apiClient } from "@/lib";
import { Category } from "../types/category.types";

export async function listStorefrontCategories(): Promise<Category[]> {
  const { data, error } = await apiClient.GET("/categories", {
    params: { query: { page: 1, limit: 100 } },
  });
  if (error || !data) throw new Error("Unable to load storefront categories");
  return data.data || [];
}
