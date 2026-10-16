import api from "@/lib/axios";
import type { BrandFormValues as brandFormValues } from "@repo/zod";
import type {
  apiPaginatedResponse,
  apiResponse,
  Brand,
} from "@/features/dashboard/types";
import type { AxiosResponse } from "axios";

export const fetchBrands = (query?: string) =>
  api.get<null, AxiosResponse<apiPaginatedResponse<Brand[]>>>(
    `/brands${query || ""}`,
  );

export const fetchBrand = (id: string) => api.get(`/brands/${id}`);

export const createBrand = (data: brandFormValues) =>
  api.post<null, AxiosResponse<apiResponse<Brand>>>(`/brands/`, data);
export const updateBrand = ({
  id,
  data,
}: {
  id: string;
  data: brandFormValues;
}) => api.put<null, AxiosResponse<apiResponse<Brand>>>(`/brands/${id}`, data);
export const deleteBrand = (id: string) =>
  api.delete<null, AxiosResponse<apiResponse<Brand>>>(`/brands/${id}`);
