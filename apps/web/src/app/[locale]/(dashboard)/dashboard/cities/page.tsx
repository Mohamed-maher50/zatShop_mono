import { DashboardCitiesView } from "@/features/cities";
import { getAllCities } from "@/features/cities/server";
import { getGovernmentOptions } from "@/features/governments/server";

export default async function CitiesPage() {
  const [cities, governments] = await Promise.all([
    getAllCities(),
    getGovernmentOptions(),
  ]);
  return <DashboardCitiesView cities={cities} governments={governments} />;
}
