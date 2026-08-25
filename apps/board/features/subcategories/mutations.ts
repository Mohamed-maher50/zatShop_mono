import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createSubCategory, deleteSubcategory, updateSubcategory } from "./api";

export const useCreateSubcategory = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: createSubCategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subcategories"] });
    },
  });
};
export const useUpdateSubcategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateSubcategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subcategories"] });
    },
  });
};
export const useDeleteSubcategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteSubcategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subcategories"] });
    },
  });
};
