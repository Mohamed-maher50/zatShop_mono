import type { Types } from "mongoose";

import { roundCurrency } from "./utils.js";

interface CartSeedCoupon {
  name: string;
  type: "percentage";
  value: number;
}

export interface CartSeedItem {
  image?: string;
  price: number;
  priceAfterDiscount?: number;
  product: Types.ObjectId;
  quantity: number;
  subtotal: number;
  title: string;
}

export interface CartSeed {
  coupon?: CartSeedCoupon;
  items: CartSeedItem[];
  subtotal: number;
  totalPriceAfterDiscount?: number;
  user?: Types.ObjectId;
}

export interface CartSeedOptions {
  coupon?: CartSeedCoupon;
  items?: CartSeedItem[];
  userId?: Types.ObjectId;
}

export const createCartSeed = ({
  coupon,
  items = [],
  userId,
}: CartSeedOptions = {}): CartSeed => {
  const subtotal = roundCurrency(
    items.reduce((total, item) => total + item.subtotal, 0),
  );
  const discount = coupon ? (subtotal * coupon.value) / 100 : 0;

  return {
    coupon,
    items,
    subtotal,
    totalPriceAfterDiscount: roundCurrency(Math.max(0, subtotal - discount)),
    user: userId,
  };
};
