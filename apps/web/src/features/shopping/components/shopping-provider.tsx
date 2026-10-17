"use client";

import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import { useBrowserState } from "@/lib/use-browser-state";
import type { CartProduct, ShoppingState } from "../schemas/shopping.schema";
import { shoppingSchema } from "../schemas/shopping.schema";

const emptyShopping: ShoppingState = { items: [], favorites: [] };
export interface ShoppingContextValue extends ShoppingState {
  ready: boolean;
  addItem: (product: CartProduct) => void;
  changeQuantity: (id: string, amount: number) => void;
  clearCart: () => void;
  toggleFavorite: (id: string) => void;
}
const ShoppingContext = createContext<ShoppingContextValue | null>(null);

export function ShoppingProvider({ children }: { children: ReactNode }) {
  const { value, update, ready } = useBrowserState(
    "zat.shopping.v1",
    shoppingSchema,
    emptyShopping,
  );
  function addItem(product: CartProduct) {
    update((current) => ({
      ...current,
      items: current.items.some((item) => item.id === product.id)
        ? current.items.map((item) =>
            item.id === product.id
              ? { ...item, quantity: Math.min(99, item.quantity + 1) }
              : item,
          )
        : current.items.length < 100
          ? [...current.items, { ...product, quantity: 1 }]
          : current.items,
    }));
  }
  function changeQuantity(id: string, amount: number) {
    if (!Number.isInteger(amount)) return;
    update((current) => ({
      ...current,
      items: current.items
        .map((item) =>
          item.id === id
            ? { ...item, quantity: Math.min(99, item.quantity + amount) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    }));
  }
  function toggleFavorite(id: string) {
    update((current) => ({
      ...current,
      favorites: current.favorites.includes(id)
        ? current.favorites.filter((saved) => saved !== id)
        : current.favorites.length < 300
          ? [...current.favorites, id]
          : current.favorites,
    }));
  }
  return (
    <ShoppingContext.Provider
      value={{
        ...value,
        ready,
        addItem,
        changeQuantity,
        clearCart: () => update((current) => ({ ...current, items: [] })),
        toggleFavorite,
      }}
    >
      {children}
    </ShoppingContext.Provider>
  );
}

export function useShopping() {
  const context = useContext(ShoppingContext);
  if (!context) throw new Error("Shopping state requires ShoppingProvider.");
  return context;
}
