import mongoose, {
  Query,
  Schema,
  Types,
  type HydratedDocument,
} from "mongoose";
import { nanoid } from "nanoid";

import type { CartItem } from "./cartModel.js";
import { CartItemSchema } from "./cartModel.js";
import { AddressSchema } from "./userModel.js";

type PaymentMethodType = "card" | "cash";

export interface OrderShippingAddress {
  address: string;
  apartment?: string;
  city: Types.ObjectId;
  fullName: string;
  governorate: Types.ObjectId;
  isDefault: boolean;
  phone: string;
}

export interface OrderEntity {
  cartItems: CartItem[];
  deliveredAt?: Date;
  isDelivered: boolean;
  isPaid: boolean;
  paidAt?: Date;
  paymentMethodType: PaymentMethodType;
  publicId: string;
  shippingAddress: OrderShippingAddress;
  shippingPrice: number;
  stripeCheckoutSessionId?: string;
  subtotal: number;
  taxPrice: number;
  totalOrderPrice: number;
  user: Types.ObjectId;
}

const orderSchema = new Schema<OrderEntity>(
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
      required: [true, "validation.order.shippingAddress.required"],
      type: AddressSchema,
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
export type OrderDocument = HydratedDocument<OrderEntity>;
export type OrderType = OrderEntity;

orderSchema.pre(/^find/, function (this: Query<unknown, OrderDocument>) {
  this.populate({
    path: "user",
    select: "name profileImg email phone",
  })
    .populate({
      path: "cartItems.product",
      select: "title imageCover ratingsAverage ratingsQuantity price stock",
    })
    .populate({
      path: "shippingAddress.city",
      select: "name",
    })
    .populate({
      path: "shippingAddress.governorate",
      select: "name",
    });
});

orderSchema.pre("save", function (this) {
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

const OrderModel = mongoose.model("Order", orderSchema);

export { OrderModel };
export default OrderModel;
