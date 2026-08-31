import api from "@/lib/axios";
import type { CreateUserInput } from "@repo/zod";
import type { userFormValues } from "@/lib/zod/usersSchema";
import type { apiPaginatedResponse, apiResponse, User } from "@/types";
import type { AxiosResponse } from "axios";

export const fetchUsers = (query?: string) =>
  api.get<null, AxiosResponse<apiPaginatedResponse<User[]>>>(
    `/users${query || ""}`
  );

export const fetchUser = (id: string) =>
  api.get<null, AxiosResponse<apiResponse<User>>>(`/users/${id}`);

export const createUser = (data: CreateUserInput) =>
  api.post<null, AxiosResponse<apiResponse<User>>>(`/users/`, data);
export const updateUser = ({
  id,
  data,
}: {
  id: string;
  data: userFormValues;
}) => api.put<null, AxiosResponse<apiResponse<User>>>(`/users/${id}`, data);
export const deleteUser = (id: string) =>
  api.delete<null, AxiosResponse<apiResponse<User>>>(`/users/${id}`);
