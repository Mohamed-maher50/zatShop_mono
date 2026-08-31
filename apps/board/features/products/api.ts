import api from "@/lib/axios";
import type { categoryFormValues } from "@/lib/zod/categoriesSchema";
import type { ProductFormValues } from "@/lib/zod/ProductsSchema";
import type { apiPaginatedResponse, apiResponse, Product } from "@/types";
import type { AxiosResponse } from "axios";

export const fetchProducts = (query?: string) =>
  api.get<null, AxiosResponse<apiPaginatedResponse<Product[]>>>(
    `/products${query || ""}`
  );

export const fetchProduct = (id: string) => api.get(`/products/${id}`);
export const createProduct = (data: ProductFormValues) =>
  api.post<null, AxiosResponse<apiResponse<Product>>>(`/products/`, data);
export const updateProduct = ({
  id,
  data,
}: {
  id: string;
  data: ProductFormValues;
}) =>
  api.put<null, AxiosResponse<apiResponse<Product>>>(`/products/${id}`, data);
export const deleteProduct = (id: string) =>
  api.delete<null, AxiosResponse<apiResponse<Product>>>(`/products/${id}`);
