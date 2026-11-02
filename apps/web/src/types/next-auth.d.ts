import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    accessToken: string;
    user: DefaultSession["user"] & {
      id: string;
      role: "user" | "manager" | "admin";
    };
  }

  interface User {
    role: "user" | "manager" | "admin";
    accessToken: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: "user" | "manager" | "admin";
    accessToken?: string;
  }
}
