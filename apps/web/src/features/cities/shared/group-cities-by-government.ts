import type { CityOption } from "../types/city-option.types";

export function groupCitiesByGovernment(cities: readonly CityOption[]) {
  const groups = new Map<string, CityOption[]>();

  for (const city of cities) {
    const group = groups.get(city.governmentId);
    if (group) group.push(city);
    else groups.set(city.governmentId, [city]);
  }

  return groups;
}
