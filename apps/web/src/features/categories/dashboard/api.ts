import api from "@/lib/axios";
import type { CategoryFormValues as categoryFormValues } from "@repo/zod";
import type {
  apiPaginatedResponse,
  apiResponse,
  Category,
} from "@/features/dashboard/types";
import type { AxiosResponse } from "axios";

export const fetchCategories = (query?: string) =>
  api.get<null, AxiosResponse<apiPaginatedResponse<Category[]>>>(
    `/categories${query || ""}`,
  );

export const fetchCategory = (id: string) => api.get(`/categories/${id}`);

export const createCategory = (data: categoryFormValues) =>
  api.post<null, AxiosResponse<apiResponse<Category>>>(`/categories/`, data);
export const updateCategory = ({
  id,
  data,
}: {
  id: string;
  data: categoryFormValues;
}) =>
  api.put<null, AxiosResponse<apiResponse<Category>>>(
    `/categories/${id}`,
    data,
  );
export const deleteCategory = (id: string) =>
  api.delete<null, AxiosResponse<apiResponse<Category>>>(`/categories/${id}`);
