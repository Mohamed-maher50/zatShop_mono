import api from "@/lib/axios";
import { LoginFormValues } from "@/lib/zod/authSchema";
import { apiPaginatedResponse, apiResponse, User } from "@/types";
import { AxiosResponse } from "axios";

interface LoginResponse extends apiResponse<User> {
  token: string;
}
export const Login = (data: LoginFormValues) =>
  api.post<null, AxiosResponse<LoginResponse>>(`/auth/login`, data);
