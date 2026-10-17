// lib/axios.ts
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import axios from "axios";
import { getSession } from "next-auth/react";
import { toast } from "sonner";

interface SessionUserWithAccessToken {
  accessToken?: string;
}

const config: AxiosRequestConfig = {
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
};

const api: AxiosInstance = axios.create(config);
export const appApi: AxiosInstance = axios.create({
  baseURL: "/api",
});

// Request interceptor - ONLY runs on client side
api.interceptors.request.use(async (request) => {
  if (typeof window === "undefined") {
    return request;
  }

  const session = await getSession();
  const accessToken = (session?.user as SessionUserWithAccessToken | undefined)
    ?.accessToken;
  if (accessToken) {
    request.headers.Authorization = `Bearer ${accessToken}`;
  }

  return request;
});

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    const isClient = typeof window !== "undefined";

    if (isClient && error.response?.status === 500) {
      toast.error("حصلت مشكلة في السيرفر، جرب مرة ثانية");
    }

    if (isClient && error.response?.status === 401) {
      // Redirect to login or signOut()
    }

    return Promise.reject(error);
  },
);

export default api;
