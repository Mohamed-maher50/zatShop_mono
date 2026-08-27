import type { HydratedDocument, Types } from "mongoose";

import mongoose, { Schema } from "mongoose";

interface CartItemVariant {
  attributes: Map<string, string>;
  sku: string;
}

export interface CartItem {
  image?: string;
  price: number;
  priceAfterDiscount?: number;
  product: Types.ObjectId;
  quantity: number;
  subtotal?: number;
  title: string;
  variant: CartItemVariant;
  variantSku: string;
}

interface CartEntity {
  coupon?: string;
  couponValue?: number;
  discount?: number;
  items: CartItem[];
  subtotal: number;
  totalPriceAfterDiscount?: number;
  user?: Types.ObjectId;
}

type CartDocument = HydratedDocument<CartEntity>;

const CartItemSchema = new mongoose.Schema<CartItem>(
  {
    product: {
      ref: "Product",
      required: true,
      type: Schema.ObjectId,
    },
    variantSku: {
      required: [true, "Variant SKU is required"],
      type: String,
    },
    title: {
      required: true,
      type: String,
    },
    image: String,
    variant: {
      sku: {
        required: true,
        trim: true,
        type: String,
        unique: true,
        uppercase: true,
      },
      attributes: { of: String, required: true, type: Map },
    },
    quantity: {
      default: 1,
      min: [1, "Quantity must be at least 1"],
      required: true,
      type: Number,
    },
    subtotal: {
      required: true,
      type: Number,
    },
    // snapshot prices
    price: {
      required: true,
      type: Number,
    },
    priceAfterDiscount: {
      type: Number,
    },
  },
  { _id: false, timestamps: true },
);

const cartSchema = new mongoose.Schema<CartEntity>(
  {
    // cartItems
    items: [CartItemSchema],
    user: {
      ref: "User",
      type: Schema.ObjectId,
    },
    subtotal: {
      default: 0,
      type: Number,
    },
    coupon: String,
    couponValue: Number,
    totalPriceAfterDiscount: {
      type: Number,
    },
  },
  { timestamps: true },
);

cartSchema.pre("validate", function (this: CartDocument) {
  this.items.forEach((item) => {
    item.subtotal = item.price * item.quantity;
  });
});

cartSchema.pre("save", function (this: CartDocument) {
  this.subtotal = this.items.reduce(
    (total, item) => total + (item.subtotal || 0),
    0,
  );

  const couponValue = this.couponValue ?? 0;
  const discount =
    this.coupon && couponValue > 0 ? (this.subtotal * couponValue) / 100 : 0;
  const totalPriceAfterDiscount =
    discount > 0 ? Math.max(0, this.subtotal - discount) : this.subtotal;

  this.subtotal = Number.parseFloat(this.subtotal.toFixed(2));
  this.discount = Number.parseFloat(discount.toFixed(2));
  this.totalPriceAfterDiscount = Number.parseFloat(
    totalPriceAfterDiscount.toFixed(2),
  );
});

// cartSchema.pre(/^find/, function (next) {
// this.populate({
//   path: 'products.product',
//   populate: { path: 'category', select: 'name', model: 'Category' },
// }).populate({
//     path: 'products.product',
//     populate: { path: 'brand', select: 'name', model: 'Brand' },
//   });
//   next();
// });
const CartModel = mongoose.model<CartEntity>("Cart", cartSchema);

export { CartItemSchema, CartModel };
export default CartModel;
