import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { AppToaster } from "@/components/ui/app-toaster";
import AuthSessionProvider from "@/providers/AuthSessionProvider";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AuthSessionProvider>
      <NuqsAdapter>{children}</NuqsAdapter>
      <Analytics />
      <AppToaster />
    </AuthSessionProvider>
  );
}
