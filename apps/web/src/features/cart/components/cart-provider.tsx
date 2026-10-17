"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale } from "next-intl";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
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

export function CartProvider({ children }: { children: ReactNode }) {
  return <ShoppingProvider>{children}</ShoppingProvider>;
}
export function useCart(): ShoppingContextValue {
  return useShopping();
}

export function CartButton() {
  const cart = useCart();
  const locale = useLocale();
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
          aria-label={`Open shopping bag, ${count} items`}
        >
          <ShoppingBag className="size-4" />
          <span className="hidden sm:inline">Bag</span>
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
          <SheetTitle>Your shopping bag ({count})</SheetTitle>
          <SheetDescription>
            Your everyday favourites, all in one place.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6">
          {items.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center gap-4 text-center">
              <ShoppingBag className="size-10 text-muted-foreground" />
              <p>Your bag is waiting for something good.</p>
              <p className="text-sm text-muted-foreground">
                Add a favourite from our collections.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex gap-4 border-b py-5">
                <div className="relative size-20 shrink-0 bg-muted">
                  <Image
                    src={item.imageSrc}
                    alt={item.name}
                    fill
                    sizes="80px"
                    className="object-contain p-2"
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <p className="text-sm font-medium">{item.name}</p>
                  <p className="text-sm text-muted-foreground">
                    EGP {item.price.toLocaleString("en-US")}
                  </p>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon-xs"
                      aria-label={`Decrease ${item.name} quantity`}
                      onClick={() => cart?.changeQuantity(item.id, -1)}
                    >
                      <Minus />
                    </Button>
                    <span className="text-sm">{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon-xs"
                      aria-label={`Increase ${item.name} quantity`}
                      disabled={item.quantity >= 99}
                      onClick={() => cart?.changeQuantity(item.id, 1)}
                    >
                      <Plus />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      className="ms-auto"
                      aria-label={`Remove ${item.name}`}
                      onClick={() =>
                        cart?.changeQuantity(item.id, -item.quantity)
                      }
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        {items.length > 0 && (
          <div className="space-y-3 border-t p-6">
            <div className="flex justify-between font-semibold">
              <span>Subtotal</span>
              <span>EGP {total.toLocaleString("en-US")}</span>
            </div>
            <SheetClose asChild>
              <Button asChild className="h-11 w-full rounded-none">
                <Link href={`/${locale}/checkout`}>
                  Continue to checkout <ArrowRight className="size-4" />
                </Link>
              </Button>
            </SheetClose>
            <p className="text-xs text-muted-foreground">
              Demo collection · no payment is taken.
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
