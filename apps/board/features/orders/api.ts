import api from "@/lib/axios";
import type { couponFormValues } from "@/lib/zod/couponsSchema";
import type { apiPaginatedResponse, apiResponse } from "@/types";
import { Order } from "@/types/orders";
import type { AxiosResponse } from "axios";
export const fetchOrders = (query?: string) =>
  api.get<null, AxiosResponse<apiPaginatedResponse<Order[]>>>(
    `/orders${query || ""}`
  );
export const createOrder = (data: couponFormValues) =>
  api.post<null, AxiosResponse<apiResponse<Order>>>(`/orders/`, data);
export const deleteOrder = (id: string) =>
  api.delete<null, AxiosResponse<apiResponse<Order>>>(`/orders/${id}`);
export const updateOrder = ({
  id,
  data,
}: {
  id: string;
  data: couponFormValues;
}) => api.put<null, AxiosResponse<apiResponse<Order>>>(`/orders/${id}`, data);
export const updatePaidStatus = (id: string) =>
  api.patch<null, AxiosResponse<apiResponse<Order>>>(`/orders/${id}/pay`);
export const updateDeliveredStatus = (id: string) =>
  api.patch<null, AxiosResponse<apiResponse<Order>>>(`/orders/${id}/deliver`);
