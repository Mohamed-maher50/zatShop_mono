import type { components } from "@/lib";
import type { CartItem } from "../schemas/cart.schema";
import { cartItemSchema } from "../schemas/cart.schema";

type ApiCart = components["schemas"]["Cart"];

export function isApiProductId(id: string): boolean {
  return /^[a-f\d]{24}$/i.test(id);
}

export function getNextQuantity(current: number, change: number): number {
  if (change > 0 && current >= 99) return current;
  if (change > 0) return Math.min(99, current + change);
  return Math.max(0, current + change);
}

export function toCartItems(cart: ApiCart | null): CartItem[] {
  return (cart?.items ?? []).map((item) =>
    cartItemSchema.parse({
      id: item.product,
      name: item.title,
      imageSrc: item.image ?? "/placeholder.jpg",
      price: item.priceAfterDiscount ?? item.price,
      quantity: item.quantity,
    }),
  );
}

export function toCartSnapshot(cart: ApiCart | null) {
  const items = toCartItems(cart);
  const subtotal = cart?.subtotal ?? 0;
  return {
    cartId: cart?._id ?? null,
    items,
    subtotal,
    total: cart?.totalPriceAfterDiscount ?? subtotal,
  };
}
