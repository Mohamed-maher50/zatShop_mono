import { QueryClient, useQuery } from "@tanstack/react-query";
import { fetchSubcategories, fetchSubcategory } from "./api";

export const useSubCategoriesQuery = (
  query: string,
  QueryClient?: QueryClient,
) =>
  useQuery({
    queryKey: ["subcategories", query],
    queryFn: () => fetchSubcategories(query),
    select(data) {
      return data.data;
    },
    ...QueryClient,
  });
export const useSubCategoryQuery = (id: string) =>
  useQuery({
    queryKey: ["subcategories", id],
    queryFn: () => fetchSubcategory(id),
  });
