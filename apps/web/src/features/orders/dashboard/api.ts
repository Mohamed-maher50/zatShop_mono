import api from "@/lib/axios";
import type {
  apiPaginatedResponse,
  apiResponse,
} from "@/features/dashboard/types";
import { Order } from "@/types/orders";
import type { AxiosResponse } from "axios";

export const fetchOrders = (query?: string) =>
  api.get<null, AxiosResponse<apiPaginatedResponse<Order[]>>>(
    `/orders${query || ""}`,
  );

export const updatePaidStatus = (id: string) =>
  api.patch<null, AxiosResponse<apiResponse<Order>>>(`/orders/${id}/pay`);

export const updateDeliveredStatus = (id: string) =>
  api.patch<null, AxiosResponse<apiResponse<Order>>>(`/orders/${id}/deliver`);
