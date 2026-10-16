import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createUser, deleteUser, updateUser } from "./api";
import { QUERY_KEY_ENUM } from "@/features/dashboard/constants/query-keys";

export const useCreateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEY_ENUM.USERS_KEY] });
    },
  });
};
export const useUpdateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEY_ENUM.USERS_KEY] });
    },
  });
};
export const useDeleteUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEY_ENUM.USERS_KEY] });
    },
  });
};
