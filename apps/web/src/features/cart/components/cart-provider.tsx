"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import type { ReactNode } from "react";
import { createContext, useContext, useRef, useState } from "react";
import { toast } from "sonner";
import { Link } from "@/lib/navigation";
import { useTranslations } from "next-intl";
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
import { apiClient, apiQuery, useBrowserState } from "@/lib";
import type {
  CartItem,
  CartProduct,
  CartStorageState,
} from "../schemas/cart.schema";
import { cartStorageSchema } from "../schemas/cart.schema";
import { CartItemCard } from "./cart-item-card";
import {
  getNextQuantity,
  isApiProductId,
  toCartSnapshot,
} from "../shared/cart-state";

export interface CartContextValue {
  cartId: string | null;
  items: CartItem[];
  subtotal: number;
  total: number;
  ready: boolean;
  isSaving: boolean;
  loadFailed: boolean;
  retry: () => void;
  addItem: (product: CartProduct, quantity?: number) => Promise<boolean>;
  changeQuantity: (id: string, amount: number) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
}

const CartContext = createContext<CartContextValue | null>(null);
const emptyCart: CartStorageState = { items: [] };

export function CartProvider({ children }: { children: ReactNode }) {
  const guest = useBrowserState(
    "zat.shopping.v1",
    cartStorageSchema,
    emptyCart,
  );
  const { data: session, status } = useSession();
  const userId = status === "authenticated" ? session.user.id : undefined;
  const queryClient = useQueryClient();
  const t = useTranslations("cart");
  const [isSaving, setIsSaving] = useState(false);
  const busy = useRef(false);
  const queryKey = ["get", "/cart", userId] as const;
  const cartQuery = useQuery({
    queryKey,
    queryFn: async ({ signal }) => {
      const { data, error, response } = await apiClient.GET("/cart", {
        signal,
      });
      if (response.status === 404) return toCartSnapshot(null);
      if (error) throw error;
      if (!data?.data) throw new Error("Cart response was empty.");
      return toCartSnapshot(data.data);
    },
    enabled: Boolean(userId),
    placeholderData: undefined,
  });
  const add = apiQuery.useMutation("post", "/cart");
  const update = apiQuery.useMutation("put", "/cart/{productId}");
  const remove = apiQuery.useMutation("delete", "/cart/{productId}");
  const clear = apiQuery.useMutation("delete", "/cart");

  async function save(action: () => Promise<unknown>): Promise<boolean> {
    if (!userId || !cartQuery.isSuccess || busy.current) return false;
    busy.current = true;
    setIsSaving(true);
    try {
      await action();
      await queryClient.invalidateQueries({ queryKey, exact: true });
      return true;
    } catch {
      toast.error(t("updateFailed"));
      return false;
    } finally {
      busy.current = false;
      setIsSaving(false);
    }
  }

  async function addItem(product: CartProduct, quantity = 1) {
    if (!Number.isInteger(quantity) || quantity < 1) return false;
    if (status === "unauthenticated") {
      if (!guest.ready) return false;
      guest.update((current) => ({
        items: current.items.some((item) => item.id === product.id)
          ? current.items.map((item) =>
              item.id === product.id
                ? {
                    ...item,
                    quantity: getNextQuantity(item.quantity, quantity),
                  }
                : item,
            )
          : current.items.length < 100
            ? [
                ...current.items,
                { ...product, quantity: Math.min(99, quantity) },
              ]
            : current.items,
      }));
      return true;
    }
    if (!isApiProductId(product.id)) {
      toast.error(t("unavailableProduct"));
      return false;
    }
    const current =
      cartQuery.data?.items.find((item) => item.id === product.id)?.quantity ??
      0;
    const next = getNextQuantity(current, quantity);
    if (next === current) return false;
    return save(() =>
      add.mutateAsync({ body: { productId: product.id, quantity: next } }),
    );
  }

  async function changeQuantity(id: string, amount: number) {
    if (!Number.isInteger(amount) || amount === 0) return false;
    if (status === "unauthenticated") {
      if (!guest.ready) return false;
      guest.update((current) => ({
        items: current.items
          .map((item) =>
            item.id === id
              ? { ...item, quantity: getNextQuantity(item.quantity, amount) }
              : item,
          )
          .filter((item) => item.quantity > 0),
      }));
      return true;
    }
    const current = cartQuery.data?.items.find(
      (item) => item.id === id,
    )?.quantity;
    if (current === undefined) return false;
    const next = getNextQuantity(current, amount);
    if (next === current) return false;
    return next === 0
      ? save(() => remove.mutateAsync({ params: { path: { productId: id } } }))
      : save(() =>
          update.mutateAsync({
            params: { path: { productId: id } },
            body: { quantity: next },
          }),
        );
  }

  async function clearCart() {
    if (status === "unauthenticated") {
      if (!guest.ready) return false;
      guest.update(() => emptyCart);
      return true;
    }
    return save(() => clear.mutateAsync({}));
  }

  return (
    <CartContext.Provider
      value={{
        cartId:
          status === "authenticated" ? (cartQuery.data?.cartId ?? null) : null,
        subtotal:
          status === "authenticated" ? (cartQuery.data?.subtotal ?? 0) : 0,
        total: status === "authenticated" ? (cartQuery.data?.total ?? 0) : 0,
        items:
          status === "unauthenticated"
            ? guest.value.items
            : (cartQuery.data?.items ?? []),
        ready:
          status === "unauthenticated"
            ? guest.ready
            : status === "authenticated" && cartQuery.isSuccess,
        isSaving,
        loadFailed: status === "authenticated" && cartQuery.isError,
        retry: () => {
          void cartQuery.refetch();
        },
        addItem,
        changeQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("Cart state requires CartProvider.");
  return context;
}

export function CartButton() {
  const cart = useCart();
  const { status } = useSession();
  const t = useTranslations("cart");
  const items = cart.items;
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const total =
    status === "authenticated"
      ? cart.total
      : items.reduce((sum, item) => sum + item.price * item.quantity, 0);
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
          {cart.loadFailed ? (
            <div className="flex h-64 flex-col items-center justify-center gap-4 text-center">
              <p role="alert" className="text-sm text-destructive">
                {t("loadFailed")}
              </p>
              <Button variant="outline" onClick={cart.retry}>
                {t("retry")}
              </Button>
            </div>
          ) : !cart.ready ? (
            <p role="status" className="py-16 text-sm text-muted-foreground">
              {t("loading")}
            </p>
          ) : items.length === 0 ? (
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
                disabled={cart.isSaving}
              />
            ))
          )}
        </div>
        {cart.ready && items.length > 0 && (
          <div className="space-y-3 border-t p-6">
            <div className="flex justify-between font-semibold">
              <span>{t("subtotal")}</span>
              <span>EGP {total.toLocaleString("en-US")}</span>
            </div>
            <SheetClose asChild>
              <Button asChild className="h-11 w-full rounded-none">
                <Link href="/checkout">
                  {t("continueToCheckout")} <ArrowRight className="size-4" />
                </Link>
              </Button>
            </SheetClose>
            {status === "unauthenticated" && (
              <p className="text-xs text-muted-foreground">{t("demoNotice")}</p>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
