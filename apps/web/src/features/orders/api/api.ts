import api from "@/lib/axios";
import type { CartResponseItem } from "@/types/carts";
import { apiPaginatedResponse } from "@/types";
import { Stripe } from "stripe";
import { CartResponse } from "@/types/carts";
import { Order } from "@/types/orders";
import { AxiosError, AxiosRequestConfig, AxiosResponse } from "axios";
import type { CreateOrderInput } from "@repo/zod";
export interface apiError extends AxiosError {
  message: string;
}
export const Orders = {
  createCashOrder: async <T>(
    data: { cartId: string } & CreateOrderInput,
    axiosOptions?: AxiosRequestConfig,
  ) => {
    const res = await api.post<
      CartResponseItem,
      AxiosResponse<apiPaginatedResponse<CartResponseItem>>
    >(`/orders/${data.cartId}`, data, axiosOptions);
    return res;
  },
  createCardOrder: async (
    data: { cartId: string } & CreateOrderInput,
    axiosOptions?: AxiosRequestConfig,
  ) => {
    const res = await api.post<
      CartResponseItem,
      AxiosResponse<{ session: Stripe.Checkout.Session }>
    >(`/orders/checkout-session/${data.cartId}`, data, axiosOptions);
    return res;
  },
  getAll: async (query: string, axiosOptions?: AxiosRequestConfig) => {
    const res = await api.get<AxiosResponse<Order[]>>(
      `/orders${query}`,
      axiosOptions,
    );
    return res;
  },
  updateQuantity: async ({
    axiosOptions,
    quantity,
    sku,
  }: {
    quantity: number;
    axiosOptions?: AxiosRequestConfig;
    sku: string;
  }) => {
    const res = await api.put<CartResponseItem, AxiosResponse<CartResponse>>(
      `/cart/${sku}`,
      { quantity },
      axiosOptions,
    );
    return res;
  },
  applyCoupon: async (
    couponName: string,
    axiosOptions?: AxiosRequestConfig,
  ) => {
    const res = await api.put<CartResponseItem, AxiosResponse<CartResponse>>(
      `/cart/applyCoupon`,
      { couponName },
      axiosOptions,
    );
    return res;
  },
  deleteProduct: async (sku: string, axiosOptions?: AxiosRequestConfig) => {
    const res = await api.delete<CartResponseItem, AxiosResponse<CartResponse>>(
      `/cart/${sku}`,
      axiosOptions,
    );
    return res;
  },
};
