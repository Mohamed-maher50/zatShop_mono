import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCoupon, deleteCoupons, updateCoupons } from "./api";

export const useDeleteCoupon = () => {
  const qs = useQueryClient();

  return useMutation({
    mutationFn: deleteCoupons,
    onSuccess: () => qs.invalidateQueries({ queryKey: ["coupons"] }),
  });
};

export const useCreateCoupon = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: createCoupon,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["coupons"] });
    },
  });
};
export const useUpdateCoupon = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateCoupons,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["coupons"] });
    },
  });
};
