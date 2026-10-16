import type { User } from "./users";
import type { Product } from "./product";

export interface Order {
  _id: string;
  user: Pick<User, "_id" | "name" | "email">;
  cartItems: Array<{
    product: Product | string;
    quantity: number;
    price: number;
  }>;
  taxPrice: number;
  shippingPrice: number;
  totalOrderPrice: number;
  paymentMethodType: "cash" | "card";
  isPaid: boolean;
  paidAt?: string;
  isDelivered: boolean;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
  publicId: string;
}
