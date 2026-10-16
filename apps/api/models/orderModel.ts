import type { HydratedDocument, Query, Types } from "mongoose";

import mongoose, { Schema } from "mongoose";
import { nanoid } from "nanoid";

import { CartItemSchema } from "./cartModel.js";
import type { CartItem } from "./cartModel.js";

type PaymentMethodType = "card" | "cash";

export interface OrderShippingAddress {
  address?: string;
  apartment?: string;
  city: string;
  firstName: string;
  governorate: string;
  lastName: string;
  phone: string;
}

interface OrderEntity {
  cartItems: CartItem[];
  deliveredAt?: Date;
  isDelivered?: boolean;
  isPaid?: boolean;
  paidAt?: Date;
  paymentMethodType?: PaymentMethodType;
  publicId?: string;
  shippingAddress: OrderShippingAddress;
  shippingPrice?: number;
  stripeCheckoutSessionId?: string;
  subtotal?: number;
  taxPrice?: number;
  totalOrderPrice?: number;
  user: Types.ObjectId;
}

export type OrderDocument = HydratedDocument<OrderEntity>;
type OrderQuery = Query<unknown, OrderDocument>;

const orderSchema = new mongoose.Schema<OrderEntity>(
  {
    publicId: {
      index: true,
      type: String,
      unique: true,
    },
    user: {
      ref: "User",
      required: [true, "validation.order.user.required"],
      type: Schema.ObjectId,
    },
    cartItems: [CartItemSchema],
    shippingAddress: {
      address: String,
      phone: {
        required: [true, "validation.order.shippingAddress.phone.required"],
        type: String,
      },
      city: {
        required: [true, "validation.order.shippingAddress.city.required"],
        type: String,
      },
      governorate: {
        required: [
          true,
          "validation.order.shippingAddress.governorate.required",
        ],
        type: String,
      },
      apartment: String,
      firstName: {
        required: [true, "validation.order.shippingAddress.firstName.required"],
        type: String,
      },
      lastName: {
        required: [true, "validation.order.shippingAddress.lastName.required"],
        type: String,
      },
    },
    taxPrice: {
      default: 0.0,
      type: Number,
    },
    shippingPrice: {
      default: 0.0,
      type: Number,
    },
    stripeCheckoutSessionId: {
      sparse: true,
      type: String,
      unique: true,
    },
    subtotal: {
      default: 0.0,
      type: Number,
    },
    totalOrderPrice: {
      default: 0.0,
      type: Number,
    },
    paymentMethodType: {
      default: "cash",
      enum: {
        values: ["card", "cash"],
        message: "validation.order.paymentMethodType.invalid",
      },
      type: String,
    },
    isPaid: {
      default: false,
      type: Boolean,
    },
    paidAt: Date,
    isDelivered: {
      default: false,
      type: Boolean,
    },
    deliveredAt: Date,
  },
  { timestamps: true },
);

orderSchema.pre(/^find/, function (this: OrderQuery) {
  this.populate({
    path: "user",
    select: "name profileImg email phone",
  }).populate({
    path: "cartItems.product",
    select: "title imageCover ratingsAverage ratingsQuantity price stock",
  });
});

orderSchema.pre("save", function (this: OrderDocument) {
  if (this.isNew && !this.publicId) {
    this.publicId = nanoid(10);
  }
});

// orderSchema.plugin(autoIncrement.plugin, {
//   model: "Order",
//   field: "id",
//   startAt: 1,
//   incrementBy: 1,
// });

const OrderModel = mongoose.model<OrderEntity>("Order", orderSchema);

export { OrderModel };
export default OrderModel;
