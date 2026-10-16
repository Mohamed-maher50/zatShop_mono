"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { OrderDetailsDrawer } from "./order-details-drawer";
import { useTranslations } from "next-intl";
import { useOrdersQuery } from "@/features/orders";
import { formatDate } from "@/lib/utils";
import { DrawerTrigger } from "@/components/ui/drawer";
import { useSearchParams } from "next/navigation";
const TABLE_TRANSLATION_HEADERS = [
  "orderNumber",
  "customer",
  "date",
  "total",
  "payment",
  "status",
  "actions",
];
export function OrdersTable() {
  const t = useTranslations("orders.table");
  const searchParams = useSearchParams();
  const { data: orders } = useOrdersQuery(`?${searchParams.toString()}`);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  if (orders?.data.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 text-center">
        <p className="text-muted-foreground">{t("noOrdersFound")}</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              {TABLE_TRANSLATION_HEADERS.map((translation_header, idx) => (
                <TableHead className="text-start" key={idx}>
                  {t(translation_header)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders?.data.map((order) => (
              <TableRow key={order._id}>
                <TableCell>
                  <p className="font-medium text-foreground">
                    {order.publicId}
                  </p>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium text-sm">{order.user.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.user.email}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="font-medium">
                    ${order.totalOrderPrice.toFixed(2)}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <Badge variant={order.isPaid ? "default" : "secondary"}>
                      {order.isPaid ? t("paid") : t("unpaid")}
                    </Badge>
                    <Badge
                      variant={"outline"}
                      className="text-xs text-muted-foreground capitalize"
                    >
                      {order.paymentMethodType}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={order.isDelivered ? "default" : "secondary"}>
                    {order.isDelivered ? t("delivered") : t("pending")}
                  </Badge>
                </TableCell>
                <TableCell>
                  <OrderDetailsDrawer order={order}>
                    <div className="flex items-center justify-end gap-2">
                      <DrawerTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="me-auto"
                          onClick={() => setIsDrawerOpen(true)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </DrawerTrigger>
                    </div>
                  </OrderDetailsDrawer>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
