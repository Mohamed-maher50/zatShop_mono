import type React from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { authOptions } from "@/features/auth/server";
import { DashboardShell } from "@/features/dashboard";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const [{ locale }, session] = await Promise.all([
    params,
    getServerSession(authOptions),
  ]);
  if (!session?.user) redirect(`/${locale}/auth/login`);
  if (session.user.role !== "admin" && session.user.role !== "manager") {
    redirect(`/${locale}`);
  }

  return <DashboardShell>{children}</DashboardShell>;
}
