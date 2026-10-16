import type React from "react";
import { AppSidebar } from "@/components/dashboard/app-sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col lg:ml-0">
        <main className="flex-1 overflow-y-auto pt-16 lg:pt-0">{children}</main>
      </div>
    </div>
  );
}
