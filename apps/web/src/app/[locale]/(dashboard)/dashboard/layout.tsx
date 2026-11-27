import type React from "react";
import { requirePageAccess } from "@/features/auth/server";
import { DashboardShell } from "@/features/dashboard";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePageAccess("/dashboard");

  return <DashboardShell>{children}</DashboardShell>;
}
