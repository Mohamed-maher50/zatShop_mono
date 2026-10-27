"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ShoppingProvider, useShopping } from "@/features/shopping";
import type { ShoppingContextValue } from "@/features/shopping";
import { CartItemCard } from "./cart-item-card";

export function CartProvider({ children }: { children: ReactNode }) {
  return <ShoppingProvider>{children}</ShoppingProvider>;
}
export function useCart(): ShoppingContextValue {
  return useShopping();
}

export function CartButton() {
  const cart = useCart();
  const locale = useLocale();
  const t = useTranslations("cart");
  const items = cart?.items ?? [];
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          className="gap-2 px-2"
          aria-label={t("openBag", { count })}
        >
          <ShoppingBag className="size-4" />
          <span className="hidden sm:inline">{t("bag")}</span>
          <span
            className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground"
            aria-live="polite"
          >
            {count}
          </span>
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader className="border-b px-6 py-6">
          <SheetTitle>{t("title", { count })}</SheetTitle>
          <SheetDescription>{t("description")}</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6">
          {items.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center gap-4 text-center">
              <ShoppingBag className="size-10 text-muted-foreground" />
              <p>{t("emptyTitle")}</p>
              <p className="text-sm text-muted-foreground">
                {t("emptyDescription")}
              </p>
            </div>
          ) : (
            items.map((item) => (
              <CartItemCard
                key={item.id}
                item={item}
                onChangeQuantity={cart.changeQuantity}
              />
            ))
          )}
        </div>
        {items.length > 0 && (
          <div className="space-y-3 border-t p-6">
            <div className="flex justify-between font-semibold">
              <span>{t("subtotal")}</span>
              <span>EGP {total.toLocaleString("en-US")}</span>
            </div>
            <SheetClose asChild>
              <Button asChild className="h-11 w-full rounded-none">
                <Link href={`/${locale}/checkout`}>
                  {t("continueToCheckout")} <ArrowRight className="size-4" />
                </Link>
              </Button>
            </SheetClose>
            <p className="text-xs text-muted-foreground">{t("demoNotice")}</p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
