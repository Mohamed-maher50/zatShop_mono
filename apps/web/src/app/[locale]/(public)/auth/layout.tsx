import type { Metadata } from "next";
import { AuthPageLayout } from "@/features/auth/server";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AuthPageLayout>{children}</AuthPageLayout>;
}
