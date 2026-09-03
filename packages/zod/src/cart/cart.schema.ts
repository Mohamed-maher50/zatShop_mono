import { z } from "zod";

import { couponNameSchema } from "../coupon";
import { productVariantSkuPattern } from "../shared";
import { mongoObjectIdSchema } from "../shared";

export const cartVariantSkuSchema = z
  .string()
  .trim()
  .regex(
    productVariantSkuPattern,
    "Invalid SKU format. Expected format: PROD-XXXXXXXXXX (uppercase letters and numbers)",
  );

export const cartQuantitySchema = z
  .number()
  .int("Quantity must be a positive integer")
  .min(1, "Quantity must be a positive integer");

export const cartProductIdSchema = mongoObjectIdSchema;
export const cartCouponNameSchema = couponNameSchema.min(
  3,
  "Coupon code must be at least 3 characters",
);

export const cartAddItemSchema = z.object({
  productId: cartProductIdSchema,
  quantity: cartQuantitySchema,
  variantSku: cartVariantSkuSchema,
});

export const cartUpdateQuantitySchema = z.object({
  quantity: cartQuantitySchema,
});

export const applyCartCouponSchema = z.object({
  couponName: cartCouponNameSchema,
});

export const cartSkuParamsSchema = z.object({
  sku: cartVariantSkuSchema,
});

export const cartSkuParamsRequestSchema = z.object({
  params: cartSkuParamsSchema,
});

export const createCartItemRequestSchema = z.object({
  body: cartAddItemSchema,
});

export const updateCartItemRequestSchema = z.object({
  body: cartUpdateQuantitySchema,
  params: cartSkuParamsSchema,
});

export const applyCartCouponRequestSchema = z.object({
  body: applyCartCouponSchema,
});
