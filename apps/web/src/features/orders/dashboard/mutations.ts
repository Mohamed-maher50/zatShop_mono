import { useMutation, useQueryClient } from "@tanstack/react-query";

import { QUERY_KEY_ENUM } from "@/features/dashboard/constants/query-keys";
import { updateDeliveredStatus, updatePaidStatus } from "./api";

export const useUpdatePaidStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePaidStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_ENUM.ORDERS_KEY] });
    },
  });
};

export const useUpdateDeliveredStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateDeliveredStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_ENUM.ORDERS_KEY] });
    },
  });
};
