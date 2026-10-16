import api from "@/lib/axios";
import type { CartAddItemInput } from "@repo/zod";
import { apiPaginatedResponse } from "@/types";
import type { CartResponse } from "@/types/carts";
import { AxiosError, AxiosRequestConfig, AxiosResponse } from "axios";
export interface apiError extends AxiosError {
  message: string;
}
export type AddToCart = CartAddItemInput;
export const cart = {
  addToCart: async <T>(data: AddToCart, axiosOptions: AxiosRequestConfig) => {
    const res = await api.post<
      AddToCart,
      AxiosResponse<apiPaginatedResponse<AddToCart>>
    >(`/cart`, data, axiosOptions);
    return res;
  },
  get: async (query: string, axiosOptions: AxiosRequestConfig) => {
    const res = await api.get<CartResponse, AxiosResponse<CartResponse>>(
      `/cart${query}`,
      axiosOptions,
    );
    return res;
  },
  updateQuantity: async ({
    axiosOptions,
    quantity,
    productId,
  }: {
    quantity: number;
    axiosOptions?: AxiosRequestConfig;
    productId: string;
  }) => {
    const res = await api.put<CartResponse, AxiosResponse<CartResponse>>(
      `/cart/${productId}`,
      { quantity },
      axiosOptions,
    );
    return res;
  },
  applyCoupon: async (
    couponName: string,
    axiosOptions?: AxiosRequestConfig,
  ) => {
    const res = await api.put<CartResponse, AxiosResponse<CartResponse>>(
      `/cart/applyCoupon`,
      { couponName },
      axiosOptions,
    );
    return res;
  },
  deleteProduct: async (
    productId: string,
    axiosOptions?: AxiosRequestConfig,
  ) => {
    const res = await api.delete<CartResponse, AxiosResponse<CartResponse>>(
      `/cart/${productId}`,
      axiosOptions,
    );
    return res;
  },
};
