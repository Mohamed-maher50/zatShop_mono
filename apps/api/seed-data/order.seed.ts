import type { Types } from "mongoose";

import { faker } from "@faker-js/faker";
import type { OrderShippingAddress } from "../models/orderModel.js";

import type { CartSeedItem } from "./cart.seed.js";
import { roundCurrency } from "./utils.js";

export interface OrderSeed {
  cartItems: CartSeedItem[];
  deliveredAt?: Date;
  isDelivered: boolean;
  isPaid: boolean;
  paidAt?: Date;
  paymentMethodType: "card" | "cash";
  publicId: string;
  shippingAddress: OrderShippingAddress;
  shippingPrice: number;
  stripeCheckoutSessionId?: string;
  subtotal: number;
  taxPrice: number;
  totalOrderPrice: number;
  user: Types.ObjectId;
}

export interface OrderSeedOptions {
  cartItems?: CartSeedItem[];
  shippingAddress: OrderShippingAddress;
  userId: Types.ObjectId;
}

export const createOrderSeed = ({
  cartItems = [],
  shippingAddress,
  userId,
}: OrderSeedOptions): OrderSeed => {
  const subtotal = roundCurrency(
    cartItems.reduce((total, item) => total + item.subtotal, 0),
  );
  const shippingPrice = faker.number.int({ max: 150, min: 0 });
  const taxPrice = roundCurrency(
    subtotal * faker.number.float({ max: 0.14, min: 0 }),
  );
  const isPaid = faker.datatype.boolean();
  const isDelivered = isPaid && faker.datatype.boolean();
  const paymentMethodType = faker.helpers.arrayElement([
    "card",
    "cash",
  ] as const);

  return {
    cartItems,
    deliveredAt: isDelivered ? faker.date.recent({ days: 14 }) : undefined,
    isDelivered,
    isPaid,
    paidAt: isPaid ? faker.date.recent({ days: 30 }) : undefined,
    paymentMethodType,
    publicId: faker.string.alphanumeric({ casing: "upper", length: 10 }),
    shippingAddress,
    shippingPrice,
    stripeCheckoutSessionId:
      paymentMethodType === "card" ? faker.string.uuid() : undefined,
    subtotal,
    taxPrice,
    totalOrderPrice: roundCurrency(subtotal + shippingPrice + taxPrice),
    user: userId,
  };
};
