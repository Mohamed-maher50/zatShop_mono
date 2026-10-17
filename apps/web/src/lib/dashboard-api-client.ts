// lib/axios.ts
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import axios from "axios";
import { getSession } from "next-auth/react";

interface SessionUserWithAccessToken {
  accessToken?: string;
}

// إعداد الـ base configuration
const config: AxiosRequestConfig = {
  baseURL: process.env.NEXT_PUBLIC_API_URL || "https://api.example.com",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
};

const api: AxiosInstance = axios.create(config);

// Request interceptor
api.interceptors.request.use(async (request) => {
  // نجيب الـ session من NextAuth
  const session = await getSession();
  if (typeof window === "undefined" || !session?.user) return request;
  const accessToken = (session.user as SessionUserWithAccessToken).accessToken;
  if (!accessToken) return request;

  request.headers.Authorization = `Bearer ${accessToken}`;
  return request;
});

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    // if (error.response) {
    // 	console.error("API error:", error.response.data);
    // } else if (error.request) {
    // 	console.error("No response from server:", error.request);
    // } else {
    // 	console.error("Axios error:", error.message);
    // }
    return Promise.reject(error);
  },
);

export default api;
