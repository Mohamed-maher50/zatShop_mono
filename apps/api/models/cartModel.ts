import { Types, type HydratedDocument, type InferSchemaType } from "mongoose";

import mongoose, { Schema } from "mongoose";

export interface CartItem {
  image?: string;
  price: number;
  priceAfterDiscount?: number;
  product: Types.ObjectId;
  quantity: number;
  subtotal?: number;
  title: string;
}

const CartItemSchema = new mongoose.Schema<CartItem>(
  {
    product: {
      ref: "Product",
      required: [true, "validation.cart.item.product.required"],
      type: Schema.ObjectId,
    },
    title: {
      required: [true, "validation.cart.item.title.required"],
      type: String,
    },
    image: String,
    quantity: {
      default: 1,
      min: [1, "validation.cart.item.quantity.min"],
      required: [true, "validation.cart.item.quantity.required"],
      type: Number,
    },
    subtotal: {
      required: [true, "validation.cart.item.subtotal.required"],
      type: Number,
    },
    price: {
      required: [true, "validation.cart.item.price.required"],
      type: Number,
    },
    priceAfterDiscount: Number,
  },
  { _id: false, timestamps: true },
);

const cartSchema = new mongoose.Schema(
  {
    items: [CartItemSchema],
    user: { ref: "User", type: Schema.ObjectId },
    subtotal: { default: 0, type: Number },
    coupon: {
      type: {
        type: String,
        enum: ["fixed", "percentage"],
      },
      name: String,
      value: Number,
    },

    totalPriceAfterDiscount: Number,
  },
  { timestamps: true },
);

export type cartType = InferSchemaType<typeof cartSchema>;
cartSchema.methods.calcPrices = function (this: cartType) {
  this.items.map((id) => {});
};
cartSchema.pre("validate", function (this: cartType) {
  this.items.forEach((item) => {
    item.subtotal = (item.priceAfterDiscount ?? item.price) * item.quantity;
  });
});

cartSchema.pre("save", function (this: cartType) {
  this.subtotal = this.items.reduce(
    (total, item) => total + (item.subtotal || 0),
    0,
  );
  const couponValue = this?.coupon?.value ?? 0;
  let discount: number = 0;

  if (couponValue > 0) {
    if (this?.coupon?.type === "fixed")
      discount = Math.min(this.subtotal, couponValue);
    else discount = (this.subtotal * couponValue) / 100;
  }
  const totalPriceAfterDiscount =
    discount > 0 ? Math.max(0, this.subtotal - discount) : this.subtotal;

  this.subtotal = Number.parseFloat(this.subtotal.toFixed(2));

  this.totalPriceAfterDiscount = Number.parseFloat(
    totalPriceAfterDiscount.toFixed(2),
  );
});

const CartModel = mongoose.model<cartType>("Cart", cartSchema);

export { CartItemSchema, CartModel };
export default CartModel;
