import { useQuery } from "@tanstack/react-query";
import { fetchCoupons } from "./api";

export const useCouponsQuery = (query: string) =>
  useQuery({
    queryKey: ["coupons", query],
    queryFn: () => fetchCoupons(query),
    select(data) {
      return data.data;
    },
  });
