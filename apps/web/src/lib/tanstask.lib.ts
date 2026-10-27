import { apiClient } from "./api.lib";
import { baseUrl } from "@/constants/api";

// Temporary compatibility export for imports created before api.lib.ts existed.
export { apiClient as client } from "./api.lib";

export async function getCategories() {
  const { data, response } = await apiClient.GET("/categories");

  if (!response.ok) {
    throw new Error(`Unable to load categories (${response.status}).`);
  }

  return data?.data ?? [];
}

export function getCategoryImageUrl(image: string | null | undefined) {
  if (!image) {
    return undefined;
  }

  return image.startsWith("/") ? new URL(image, baseUrl).toString() : image;
}
