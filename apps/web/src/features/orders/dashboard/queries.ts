import { useQuery } from "@tanstack/react-query";
import { fetchOrders } from "./api";
import { QUERY_KEY_ENUM } from "@/features/dashboard/constants/query-keys";

export const useOrdersQuery = (query: string) =>
  useQuery({
    queryKey: [QUERY_KEY_ENUM.ORDERS_KEY, query],
    queryFn: () => fetchOrders(query),
    select(data) {
      return data.data;
    },
  });
