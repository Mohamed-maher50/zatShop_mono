import type { Types } from "mongoose";

import { faker } from "@faker-js/faker";

import { roundCurrency } from "./utils.js";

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
  coupon?: string;
  couponValue?: number;
  items: CartSeedItem[];
  subtotal: number;
  totalPriceAfterDiscount?: number;
  user?: Types.ObjectId;
}

export interface CartSeedOptions {
  coupon?: string;
  couponValue?: number;
  items?: CartSeedItem[];
  userId?: Types.ObjectId;
}

export const createCartSeed = ({
  coupon,
  couponValue,
  items = [],
  userId,
}: CartSeedOptions = {}): CartSeed => {
  const subtotal = roundCurrency(
    items.reduce((total, item) => total + item.subtotal, 0),
  );
  const resolvedCouponValue = coupon
    ? (couponValue ?? faker.number.int({ max: 25, min: 5 }))
    : undefined;
  const discount = resolvedCouponValue
    ? (subtotal * resolvedCouponValue) / 100
    : 0;

  return {
    coupon,
    couponValue: resolvedCouponValue,
    items,
    subtotal,
    totalPriceAfterDiscount: roundCurrency(Math.max(0, subtotal - discount)),
    user: userId,
  };
};
