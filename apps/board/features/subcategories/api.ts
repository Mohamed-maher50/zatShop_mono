import api from "@/lib/axios";
import { categoryFormValues } from "@/lib/zod/categoriesSchema";
import type { apiPaginatedResponse, apiResponse, Subcategory } from "@/types";
import type { AxiosResponse } from "axios";

export const fetchSubcategories = (query?: string) =>
  api.get<null, AxiosResponse<apiPaginatedResponse<Subcategory[]>>>(
    `/subcategories${query || ""}`
  );

export const fetchSubcategory = (id: string) => api.get(`/subcategories/${id}`);

export const createSubCategory = (data: categoryFormValues) =>
  api.post<null, AxiosResponse<apiResponse<Subcategory>>>(
    `/subcategories/`,
    data
  );
export const updateSubcategory = ({
  id,
  data,
}: {
  id: string;
  data: categoryFormValues;
}) =>
  api.put<null, AxiosResponse<apiResponse<Subcategory>>>(
    `/subcategories/${id}`,
    data
  );
export const deleteSubcategory = (id: string) =>
  api.delete<null, AxiosResponse<apiResponse<Subcategory>>>(
    `/subcategories/${id}`
  );
