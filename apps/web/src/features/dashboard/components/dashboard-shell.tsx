"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { DashboardSidebar } from "./dashboard-sidebar";

export function DashboardShell({ children }: { children: ReactNode }) {
  const t = useTranslations("dashboard.navigation");

  return (
    <SidebarProvider>
      <DashboardSidebar />
      <SidebarInset>
        <div className="flex h-12 items-center border-b border-border px-4 md:hidden">
          <SidebarTrigger aria-label={t("open")} className="size-8" />
        </div>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
