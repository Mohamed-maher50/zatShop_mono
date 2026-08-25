"use client";

import { ReactNode, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Package, CreditCard, MapPin, CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { formatDate } from "@/lib/utils";
import { Order } from "@/types/orders";
import {
  useUpdateDeliveredStatus,
  useUpdatePaidStatus,
} from "@/features/orders/mutations";
import { toast } from "sonner";

interface OrderDetailsDrawerProps {
  order: Order | null;
  children: ReactNode;
}

export function OrderDetailsDrawer({
  order,
  children,
}: OrderDetailsDrawerProps) {
  const t = useTranslations("orders.detailsDrawer");
  const [isPaid, setIsPaid] = useState(order?.isPaid || false);
  const [isDelivered, setIsDelivered] = useState(order?.isDelivered || false);
  const updatePayStatusMutation = useUpdatePaidStatus();
  const updateDeliveredStatusMutation = useUpdateDeliveredStatus();
  if (!order) return null;

  const handleUpdatePayment = async () => {
    const request = updatePayStatusMutation.mutateAsync(order._id);
    toast.promise(request, {
      success: t("paySuccess"),
      loading: t("payLoading"),
      error: t("payError"),
    });
  };

  const handleUpdateDelivery = async () => {
    const request = updateDeliveredStatusMutation.mutateAsync(order._id);
    toast.promise(request, {
      loading: t("deliverLoading"),
      success: t("deliverSuccess"),
      error: t("deliverError"),
    });
  };

  return (
    <Sheet>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{t("orderDetails")}</SheetTitle>
          <SheetDescription>{order._id}</SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Status Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 border border-border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">
                  {t("paymentStatus")}
                </span>
              </div>
              <Badge
                variant={order.isPaid ? "default" : "secondary"}
                className="mb-2"
              >
                {order.isPaid ? t("paid") : t("unpaid")}
              </Badge>
              {order.isPaid && order.paidAt && (
                <p className="text-xs text-muted-foreground">
                  {formatDate(order.paidAt)}
                </p>
              )}
              {!order.isPaid && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2 w-full bg-transparent"
                  onClick={handleUpdatePayment}
                >
                  {t("markAsPaid")}
                </Button>
              )}
            </div>

            <div className="p-4 border border-border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Package className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">
                  {t("deliveryStatus")}
                </span>
              </div>
              <Badge
                variant={order.isDelivered ? "default" : "secondary"}
                className="mb-2"
              >
                {order.isDelivered ? t("delivered") : t("pending")}
              </Badge>
              {order.isDelivered && order.deliveredAt && (
                <p className="text-xs text-muted-foreground">
                  {formatDate(order.deliveredAt)}
                </p>
              )}
              {!order.isDelivered && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2 w-full bg-transparent"
                  onClick={handleUpdateDelivery}
                >
                  {t("markAsDelivered")}
                </Button>
              )}
            </div>
          </div>

          {/* Customer Information */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {t("customerInformation")}
            </h3>
            <div className="space-y-2 p-4 bg-muted/50 rounded-lg">
              <div>
                <p className="text-sm font-medium">{order.user.name}</p>
                <p className="text-sm text-muted-foreground">
                  {order.user.email}
                </p>
              </div>
              <Separator />
              {/* <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">
                  {t("shippingAddress")}
                </p>
                <p className="text-sm">{order.shippingAddress.street}</p>
                <p className="text-sm">
                  {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                  {order.shippingAddress.zipCode}
                </p>
              </div> */}
            </div>
          </div>
          {}
          {/* Order Items */}
          <div>
            <h3 className="font-semibold mb-3">{t("orderItems")}</h3>
            <div className="space-y-3">
              {order.cartItems.map((item, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between p-4 border border-border rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.product.title}</p>
                    {
                      <>
                        {item.product.variants
                          .filter((v) => {
                            return v.sku === item.variantSku;
                          })
                          .map((v) => {
                            return (
                              <div key={v.sku}>
                                {Object.entries(v.attributes).map(
                                  ([Key, value]) => {
                                    return (
                                      <div key={Key}>
                                        {Key}:{value}
                                      </div>
                                    );
                                  }
                                )}
                              </div>
                            );
                          })}
                      </>
                    }
                    {/* {item.color && (
                      <Badge variant="secondary" className="mt-1">
                        {item.color}
                      </Badge>
                    )} */}
                    <p className="text-sm text-muted-foreground mt-1">
                      {t("quantity")} {item.quantity}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {item.price.toFixed(2)}
                      {t("egy")}
                    </p>
                    <p className="text-xs text-muted-foreground">{t("each")}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="p-4 border border-border rounded-lg space-y-2">
            <h3 className="font-semibold mb-3">{t("orderSummary")}</h3>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("subtotal")}</span>
              <span>
                {(
                  order.totalOrderPrice -
                  order.taxPrice -
                  order.shippingPrice
                ).toFixed(2)}
                {t("egy")}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("tax")}</span>
              <span>
                {" "}
                {order.taxPrice.toFixed(2)}
                {t("egy")}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("shipping")}</span>
              <span>
                {order.shippingPrice
                  ? t("free")
                  : `  ${order.shippingPrice.toFixed(2)}  ${t("egy")}`}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between font-semibold">
              <span>{t("total")}</span>
              <span>
                {" "}
                {order.totalOrderPrice.toFixed(2)}
                {t("egy")}
              </span>
            </div>
          </div>

          {/* Payment Method */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <p className="text-sm font-medium mb-1">{t("paymentMethod")}</p>
            <p className="text-sm text-muted-foreground capitalize">
              {t(order.paymentMethodType.toString().toLocaleLowerCase())}
            </p>
          </div>

          {/* Order Timeline */}
          <div>
            <h3 className="font-semibold mb-3">{t("orderTimeline")}</h3>
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <div className="flex-1 w-px bg-border mt-2" />
                </div>
                <div className="pb-6">
                  <p className="text-sm font-medium">{t("orderPlaced")}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
              </div>
              {isPaid && order.paidAt && (
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <div className="flex-1 w-px bg-border mt-2" />
                  </div>
                  <div className="pb-6">
                    <p className="text-sm font-medium">
                      {t("paymentConfirmed")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(order.paidAt)}
                    </p>
                  </div>
                </div>
              )}
              {isDelivered && order.deliveredAt && (
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{t("orderDelivered")}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(order.deliveredAt)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </SheetContent>
      {children}
    </Sheet>
  );
}
