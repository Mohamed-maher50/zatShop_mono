import "server-only";

import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { z } from "zod";

import { accountActivationSchema, loginSchema } from "@repo/zod";

import { apiClient } from "@/lib";

const authResponseSchema = z.object({
  data: z.object({
    _id: z.string().min(1),
    name: z.string(),
    email: z.string().email(),
    image: z.string().nullish(),
    role: z.enum(["user", "manager", "admin"]),
  }),
  token: z.string().min(1),
});

function readIdentity(payload: unknown) {
  const parsed = authResponseSchema.parse(payload);
  return {
    id: parsed.data._id,
    name: parsed.data.name,
    email: parsed.data.email,
    image: parsed.data.image ?? null,
    role: parsed.data.role,
    accessToken: parsed.token,
  };
}

const providers: NextAuthOptions["providers"] = [
  CredentialsProvider({
    id: "activation",
    name: "Account activation",
    credentials: {
      email: { type: "email" },
      verificationCode: { type: "text" },
      activationToken: { type: "text" },
      locale: { type: "text" },
    },
    async authorize(credentials) {
      const parsed = accountActivationSchema.safeParse(credentials);
      if (!parsed.success) return null;
      const { data, error, response } = await apiClient.POST("/auth/activate", {
        body: parsed.data,
        headers: {
          "Accept-Language": credentials?.locale === "en" ? "en" : "ar",
        },
      });
      if (response.status === 429) throw new Error("ActivationRateLimited");
      if (error || !response.ok) return null;
      return readIdentity(data);
    },
  }),
  CredentialsProvider({
    name: "Email and password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const parsed = loginSchema.safeParse({
        email: credentials?.email,
        password: credentials?.password,
      });
      if (!parsed.success) return null;

      const { data, error, response } = await apiClient.POST("/auth/login", {
        body: {
          email: parsed.data.email,
          password: parsed.data.password,
        },
      });
      if (response.status === 401) return null;
      if (
        response.status === 403 &&
        error &&
        "code" in error &&
        error.code === "EMAIL_NOT_VERIFIED"
      )
        throw new Error("EmailNotVerified");
      if (error || !response.ok)
        throw new Error("Authentication request failed");
      return readIdentity(data);
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  );
}

export const authOptions = {
  providers,
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;
      if (!account.id_token) return false;

      try {
        const { data, error, response } = await apiClient.POST("/auth/google", {
          body: { id_token: account.id_token },
        });
        if (error || !response.ok) return false;
        const identity = readIdentity(data);
        user.id = identity.id;
        user.name = identity.name;
        user.email = identity.email;
        user.image = identity.image;
        user.role = identity.role;
        user.accessToken = identity.accessToken;
        return true;
      } catch {
        return false;
      }
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken ?? "";
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = token.role ?? "user";
      }
      return session;
    },
  },
} satisfies NextAuthOptions;
