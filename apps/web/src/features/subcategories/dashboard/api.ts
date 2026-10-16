import api from "@/lib/axios";
import type { SubcategoryFormValues as subcategoryFormValues } from "@repo/zod";
import type {
  apiPaginatedResponse,
  apiResponse,
  Subcategory,
} from "@/features/dashboard/types";
import type { AxiosResponse } from "axios";

export const fetchSubcategories = (query?: string) =>
  api.get<null, AxiosResponse<apiPaginatedResponse<Subcategory[]>>>(
    `/subcategories${query || ""}`,
  );

export const fetchSubcategory = (id: string) => api.get(`/subcategories/${id}`);

export const createSubCategory = (data: subcategoryFormValues) =>
  api.post<null, AxiosResponse<apiResponse<Subcategory>>>(
    `/subcategories/`,
    data,
  );
export const updateSubcategory = ({
  id,
  data,
}: {
  id: string;
  data: subcategoryFormValues;
}) =>
  api.put<null, AxiosResponse<apiResponse<Subcategory>>>(
    `/subcategories/${id}`,
    data,
  );
export const deleteSubcategory = (id: string) =>
  api.delete<null, AxiosResponse<apiResponse<Subcategory>>>(
    `/subcategories/${id}`,
  );
