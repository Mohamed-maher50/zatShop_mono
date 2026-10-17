"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/features/cart";
import type { DeliveryMethod } from "../shared/checkout-totals";
import { getCheckoutTotals } from "../shared/checkout-totals";

export function OrderSummary({ delivery }: { delivery: DeliveryMethod }) {
  const cart = useCart();
  const totals = getCheckoutTotals(cart.items, delivery);
  return (
    <aside className="border bg-muted/30 p-6 sm:p-8 lg:sticky lg:top-32">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-xl font-medium tracking-tight">In your bag.</h2>
        <Badge variant="outline" className="rounded-none text-[9px]">
          {cart.items.reduce((sum, item) => sum + item.quantity, 0)} items
        </Badge>
      </div>
      <div className="max-h-96 space-y-5 overflow-y-auto pe-1">
        {cart.items.map((item) => (
          <div key={item.id} className="flex gap-4 border-b pb-5">
            <div className="relative size-20 shrink-0 bg-product-bg">
              <Image
                src={item.imageSrc}
                alt={item.name}
                fill
                sizes="80px"
                className="object-contain p-2"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium leading-5">{item.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                EGP {(item.price * item.quantity).toLocaleString("en-US")}
              </p>
              <div className="mt-3 flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-xs"
                  aria-label={`Decrease ${item.name} quantity`}
                  onClick={() => cart.changeQuantity(item.id, -1)}
                >
                  <Minus />
                </Button>
                <span className="text-xs">{item.quantity}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-xs"
                  aria-label={`Increase ${item.name} quantity`}
                  disabled={item.quantity >= 99}
                  onClick={() => cart.changeQuantity(item.id, 1)}
                >
                  <Plus />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="ms-auto"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => cart.changeQuantity(item.id, -item.quantity)}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <dl className="mt-6 space-y-3 text-xs">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd>EGP {totals.subtotal.toLocaleString("en-US")}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">
            {delivery === "express" ? "Express" : "Standard"} delivery estimate
          </dt>
          <dd>{totals.shipping === 0 ? "Free" : `EGP ${totals.shipping}`}</dd>
        </div>
        <div className="flex justify-between border-t pt-4 text-base font-medium">
          <dt>Estimated total</dt>
          <dd>EGP {totals.total.toLocaleString("en-US")}</dd>
        </div>
      </dl>
      <p className="mt-5 text-[10px] leading-6 text-muted-foreground">
        Demo delivery estimates: standard EGP 50, free from EGP 1,500; express
        EGP 100. No payment is collected.
      </p>
    </aside>
  );
}
