import api from "@/lib/axios";
import { apiResponse, User } from "@/types";
import { AxiosResponse } from "axios";
import type {
  ForgotPasswordInput,
  LoginInput,
  ResetPasswordInput,
  VerifyResetCodeInput,
} from "@repo/zod";

interface LoginResponse extends apiResponse<User> {
  token: string;
}

export const Login = (data: LoginInput) =>
  api.post<null, AxiosResponse<LoginResponse>>(`/auth/login`, data);

export const ForgotPassword = (data: ForgotPasswordInput) =>
  api.post<null, AxiosResponse<{ message: string }>>(
    "/auth/forgotPasswords",
    data,
  );

export interface VerifyResetCodeResponse {
  message: string;
}

export const verifyResetCode = (
  data: VerifyResetCodeInput,
): Promise<AxiosResponse<VerifyResetCodeResponse>> =>
  api.post("/auth/verifyResetCode", data);

export const resetPassword = (
  data: ResetPasswordInput,
): Promise<AxiosResponse<ResetPasswordInput>> =>
  api.put("/auth/resetPassword", data);
