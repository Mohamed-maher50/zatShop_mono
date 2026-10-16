import { useQuery } from "@tanstack/react-query";

import { fetchCategories, fetchCategory } from "./api";

export const useCategoriesQuery = (query: string) =>
  useQuery({
    queryKey: ["categories", query],
    queryFn: () => fetchCategories(query),
    select(data) {
      return data.data;
    },
  });
export const useCategoryQuery = (id: string) =>
  useQuery({
    queryKey: ["category", id],
    queryFn: () => fetchCategory(id),
  });
