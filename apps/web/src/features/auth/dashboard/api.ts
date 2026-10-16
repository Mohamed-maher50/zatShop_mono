import api from "@/lib/axios";
import type { LoginFormValues } from "@repo/zod";
import { apiResponse, User } from "@/features/dashboard/types";
import { AxiosResponse } from "axios";

interface LoginResponse extends apiResponse<User> {
  token: string;
}
export const Login = (data: LoginFormValues) =>
  api.post<null, AxiosResponse<LoginResponse>>(`/auth/login`, data);
