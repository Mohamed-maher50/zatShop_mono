import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createOrder,
  deleteOrder,
  updateDeliveredStatus,
  updateOrder,
  updatePaidStatus,
} from "./api";
import { QUERY_KEY_ENUM } from "../keys";

export const useDeleteOrder = () => {
  const qs = useQueryClient();

  return useMutation({
    mutationFn: deleteOrder,
    onSuccess: () =>
      qs.invalidateQueries({ queryKey: [QUERY_KEY_ENUM.ORDERS_KEY] }),
  });
};

export const useCreateOrder = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEY_ENUM.ORDERS_KEY] });
    },
  });
};
export const useUpdateOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateOrder,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEY_ENUM.ORDERS_KEY] });
    },
  });
};

export const useUpdatePaidStatus = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: updatePaidStatus,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEY_ENUM.ORDERS_KEY] });
    },
  });
};

export const useUpdateDeliveredStatus = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: updateDeliveredStatus,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEY_ENUM.ORDERS_KEY] });
    },
  });
};
