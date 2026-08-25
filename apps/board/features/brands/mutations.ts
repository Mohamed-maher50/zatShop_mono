import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createBrand, deleteBrand, updateBrand } from "./api";

export const useCreateBrand = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: createBrand,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["brands"] });
        },
    });
};
export const useUpdateBrand = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: updateBrand,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["brands"] });
        },
    });
};
export const useDeleteBrand = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: deleteBrand,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["brands"] });
        },
    });
};
