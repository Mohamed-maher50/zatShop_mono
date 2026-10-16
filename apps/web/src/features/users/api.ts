import api from "@/lib/axios";
import {
  Address,
  apiPaginatedResponse,
  apiResponse,
  User as UserType,
} from "@/types";
import { AxiosResponse } from "axios";
import type {
  SignupInput,
  UpdateLoggedUserInput,
  UserPasswordChangeInput,
} from "@repo/zod";

export const User = {
  signup: async (data: SignupInput) =>
    await api.post<null, AxiosResponse<apiResponse<UserType>>>(
      `/auth/signup`,
      data,
    ),
  getUserProfile: async () =>
    await api.get<null, AxiosResponse<apiPaginatedResponse<UserType>>>(
      `/users/getMe`,
    ),
  updatePassword: async (data: UserPasswordChangeInput) =>
    await api.put<null, AxiosResponse<apiPaginatedResponse<UserType>>>(
      `/users/changeMyPassword/`,
      data,
    ),
  deleteAccount: async () =>
    await api.delete<null, AxiosResponse<apiPaginatedResponse<UserType>>>(
      `/users/deleteMe`,
    ),

  updateProfile: async (data: UpdateLoggedUserInput) =>
    await api.put<null, AxiosResponse<apiResponse<UserType>>>(
      `/users/updateMe`,
      data,
    ),

  updateAddress: async (data: Address) =>
    await api.put<null, AxiosResponse<apiResponse<Address>>>(
      `/addresses/${data._id}`,
      data,
    ),
  newAddress: async (data: Omit<Address, "_id">) =>
    await api.post<null, AxiosResponse<apiResponse<Address[]>>>(
      `/addresses`,
      data,
    ),
  getAddresses: async () =>
    await api.get<null, AxiosResponse<apiResponse<Address[]>>>(`/addresses`),
  deleteAddress: async (addressId: string) =>
    await api.delete<null, AxiosResponse<apiResponse<Address>>>(
      `/addresses/${addressId}`,
    ),
};
