import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { apiClient } from "@/lib";
import type { GovernmentOption } from "../types/government-option.types";

export const governmentCacheTags = {
  list: "locations:governments",
};

export async function getAllGovernments() {
  "use cache";

  cacheLife("hours");
  cacheTag(governmentCacheTags.list);

  const { data, response } = await apiClient.GET("/governments");

  if (!response.ok || !data) {
    throw new Error(`Failed to load governorates (${response.status})`);
  }

  return data.data ?? [];
}

export async function getGovernmentOptions(): Promise<GovernmentOption[]> {
  const governments = await getAllGovernments();
  return governments.map(({ _id, name, shappingPrice }) => ({
    _id,
    name,
    shappingPrice,
  }));
}
