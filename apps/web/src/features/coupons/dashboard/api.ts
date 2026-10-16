import api from "@/lib/axios";
import type { CouponFormValues as couponFormValues } from "@repo/zod";
import type {
  apiPaginatedResponse,
  apiResponse,
  Coupon,
} from "@/features/dashboard/types";
import type { AxiosResponse } from "axios";
export const fetchCoupons = (query?: string) =>
  api.get<null, AxiosResponse<apiPaginatedResponse<Coupon[]>>>(
    `/coupons${query || ""}`,
  );
export const createCoupon = (data: couponFormValues) =>
  api.post<null, AxiosResponse<apiResponse<Coupon>>>(`/coupons/`, data);
export const deleteCoupons = (id: string) =>
  api.delete<null, AxiosResponse<apiResponse<Coupon>>>(`/coupons/${id}`);
export const updateCoupons = ({
  id,
  data,
}: {
  id: string;
  data: couponFormValues;
}) => api.put<null, AxiosResponse<apiResponse<Coupon>>>(`/coupons/${id}`, data);
