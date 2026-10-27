import { DollarSign, ShoppingCart, TrendingUp, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageContainer, PageHeader, PageTitle, Paragraph } from "@/components";

import { DashboardPanel } from "../components/dashboard-panel";
import { KpiCard } from "../components/kpi-card";

export async function DashboardOverviewView() {
  const t = await getTranslations("dashboard");
  const kpis = [
    {
      title: t("kpis.totalRevenue"),
      value: "$45,231.89",
      change: `+20.1% ${t("kpis.fromLastMonth")}`,
      icon: DollarSign,
    },
    {
      title: t("kpis.orders"),
      value: "2,350",
      change: `+180 ${t("kpis.fromLastMonth")}`,
      icon: ShoppingCart,
    },
    {
      title: t("kpis.users"),
      value: "12,234",
      change: `+401 ${t("kpis.fromLastMonth")}`,
      icon: Users,
    },
    {
      title: t("kpis.growthRate"),
      value: "12.5%",
      change: `+4.5% ${t("kpis.fromLastMonth")}`,
      icon: TrendingUp,
    },
  ];
  const activities = [
    {
      action: t("recentActivity.newOrderPlaced"),
      detail: "Order #1234 - $124.00",
      time: `2 ${t("recentActivity.minutesAgo")}`,
    },
    {
      action: t("recentActivity.productUpdated"),
      detail: "iPhone 15 Pro - Stock increased",
      time: `1 ${t("recentActivity.hourAgo")}`,
    },
    {
      action: t("recentActivity.newUserRegistered"),
      detail: "john.doe@example.com",
      time: `3 ${t("recentActivity.hoursAgo")}`,
    },
  ];
  const quickStats = [
    {
      label: t("quickStats.productsInStock"),
      value: "1,234",
      className: "text-foreground",
    },
    {
      label: t("quickStats.lowStockItems"),
      value: "23",
      className: "text-destructive",
    },
    {
      label: t("quickStats.pendingOrders"),
      value: "45",
      className: "text-foreground",
    },
    {
      label: t("quickStats.activeCoupons"),
      value: "8",
      className: "text-foreground",
    },
  ];

  return (
    <PageContainer variant="dashboard">
      <PageHeader variant="dashboard">
        <PageTitle variant="dashboard">{t("name")}</PageTitle>
        <Paragraph muted className="mt-2 leading-normal">
          {t("welcomeBack")}
        </Paragraph>
      </PageHeader>
      <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.title} {...kpi} />
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <DashboardPanel title={t("recentActivity.title")}>
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.detail} className="flex items-start gap-4">
                <div className="mt-2 h-2 w-2 rounded-full bg-primary" />
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium text-foreground">
                    {activity.action}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {activity.detail}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </DashboardPanel>
        <DashboardPanel title={t("quickStats.title")}>
          <div className="space-y-4">
            {quickStats.map((stat) => (
              <div
                key={stat.label}
                className="flex items-center justify-between"
              >
                <span className="text-sm text-muted-foreground">
                  {stat.label}
                </span>
                <span className={`text-sm font-medium ${stat.className}`}>
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </DashboardPanel>
      </div>
    </PageContainer>
  );
}
