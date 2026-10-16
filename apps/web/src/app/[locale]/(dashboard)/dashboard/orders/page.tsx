"use client";

import { OrdersTable } from "@/components/orders/orders-table";
import { useTranslations } from "next-intl";
import OrdersFiltration from "@/components/orders/OrdersFiltration";

export default function OrdersPage() {
  const t = useTranslations("orders");

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground text-balance">
          {t("title")}
        </h1>
        <p className="text-muted-foreground mt-2">{t("subtitle")}</p>
      </div>

      <OrdersFiltration />
      <OrdersTable />
    </div>
  );
}
