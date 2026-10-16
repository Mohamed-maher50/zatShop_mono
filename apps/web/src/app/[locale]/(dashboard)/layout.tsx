import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { Toaster } from "sonner";
import Providers from "@/features/dashboard/components/provides";
import AuthSessionProvider from "@/providers/AuthSessionProvider";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AuthSessionProvider>
      <NuqsAdapter>
        <Providers>{children}</Providers>
      </NuqsAdapter>
      <Analytics />
      <Toaster position="top-center" richColors />
    </AuthSessionProvider>
  );
}
