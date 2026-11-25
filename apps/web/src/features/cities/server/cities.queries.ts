import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { apiClient } from "@/lib";
import type { CityOption } from "../types/city-option.types";

export const cityCacheTags = {
  list: "locations:cities",
};

export async function getAllCities() {
  "use cache";

  cacheLife("hours");
  cacheTag(cityCacheTags.list);

  const { data, response } = await apiClient.GET("/cities");

  if (!response.ok || !data) {
    throw new Error(`Failed to load cities (${response.status})`);
  }

  return data.data ?? [];
}

export async function getCityOptions(): Promise<CityOption[]> {
  const cities = await getAllCities();
  return cities.map(({ _id, government_id, name }) => ({
    _id,
    governmentId:
      typeof government_id === "string" ? government_id : government_id._id,
    name,
  }));
}
