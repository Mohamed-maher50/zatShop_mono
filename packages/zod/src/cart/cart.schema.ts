import { z } from "zod";

import { couponNameSchema } from "../coupon";
import { mongoObjectIdSchema } from "../shared";

export const cartQuantitySchema = z
  .number()
  .int("يجب أن تكون الكمية عددًا صحيحًا موجبًا.")
  .min(1, "يجب أن تكون الكمية عددًا صحيحًا موجبًا.");

export const cartProductIdSchema = mongoObjectIdSchema;
export const cartCouponNameSchema = couponNameSchema.min(
  3,
  "يجب ألا يقل رمز الكوبون عن 3 أحرف.",
);

export const cartAddItemSchema = z.object({
  productId: cartProductIdSchema,
  quantity: cartQuantitySchema,
});

export const cartUpdateQuantitySchema = z.object({
  quantity: cartQuantitySchema,
});

export const applyCartCouponSchema = z.object({
  couponName: cartCouponNameSchema,
});

export const cartProductParamsSchema = z.object({
  productId: cartProductIdSchema,
});
