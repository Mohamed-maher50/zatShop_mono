import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { DollarSign, ShoppingCart, Users, TrendingUp } from "lucide-react";
import { getTranslations } from "next-intl/server";

export default async function DashboardPage() {
  const t = await getTranslations("dashboard");
  // Mock KPI data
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

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground text-balance">
          {t("name")}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t("welcomeBack")}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {kpis.map((kpi) => (
          <Card key={kpi.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {kpi.title}
              </CardTitle>
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {kpi.value}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{kpi.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("recentActivity.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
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
              ].map((activity, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="h-2 w-2 rounded-full bg-primary mt-2" />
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("quickStats.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {t("quickStats.productsInStock")}
                </span>
                <span className="text-sm font-medium text-foreground">
                  1,234
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {t("quickStats.lowStockItems")}
                </span>
                <span className="text-sm font-medium text-destructive">23</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {t("quickStats.pendingOrders")}
                </span>
                <span className="text-sm font-medium text-foreground">45</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {t("quickStats.activeCoupons")}
                </span>
                <span className="text-sm font-medium text-foreground">8</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
