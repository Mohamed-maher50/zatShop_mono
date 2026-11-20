"use client";

import { Badge } from "@/components/ui/badge";
import { CartItemCard, useCart } from "@/features/cart";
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
          <CartItemCard
            key={item.id}
            item={item}
            onChangeQuantity={cart.changeQuantity}
            disabled={cart.isSaving}
            variant="summary"
          />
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
