import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";

import {
  Badge,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui";

import type { AccountOrder } from "../types/order.types";

export function OrderCard({ order }: { order: AccountOrder }) {
  const locale = useLocale();
  const t = useTranslations("account.orders");
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EGP",
  });
  const itemCount = order.cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  return (
    <Card className="gap-0 rounded-none py-0">
      <CardHeader className="gap-3 border-b p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h3 className="break-all text-sm font-medium">
            {t("orderNumber", { id: order.publicId ?? order._id ?? "—" })}
          </h3>
          <div className="flex flex-wrap gap-2">
            <Badge variant={order.isPaid ? "default" : "secondary"}>
              {t(order.isPaid ? "paid" : "unpaid")}
            </Badge>
            <Badge variant={order.isDelivered ? "default" : "outline"}>
              {t(order.isDelivered ? "delivered" : "processing")}
            </Badge>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          {order.createdAt && (
            <time dateTime={order.createdAt}>
              {new Date(order.createdAt).toLocaleDateString(locale)} ·{" "}
            </time>
          )}
          {t("itemCount", { count: itemCount })}
        </p>
      </CardHeader>
      <CardContent className="p-5 sm:p-6">
        <details>
          <summary className="cursor-pointer text-sm">{t("viewItems")}</summary>
          <div className="mt-4 flex flex-col gap-4">
            {order.cartItems.map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                {item.image && (
                  <div className="relative size-12 shrink-0 bg-muted">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="48px"
                      className="object-contain p-1"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm">{item.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("quantity", { count: item.quantity })}
                  </p>
                </div>
                <span className="text-sm">
                  {money.format(
                    item.subtotal ??
                      (item.priceAfterDiscount ?? item.price) * item.quantity,
                  )}
                </span>
              </div>
            ))}
          </div>
        </details>
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-3 border-t p-5 sm:p-6">
        {order.paymentMethodType && (
          <p className="text-xs text-muted-foreground">
            {t(order.paymentMethodType)}
          </p>
        )}
        <div className="flex justify-between gap-3 text-sm font-medium">
          <span>{t("total")}</span>
          <span>
            {order.totalOrderPrice == null
              ? "—"
              : money.format(order.totalOrderPrice)}
          </span>
        </div>
      </CardFooter>
    </Card>
  );
}
