import { z } from "zod";

import { couponNameSchema } from "../coupon";
import { mongoObjectIdSchema, productVariantSkuPattern } from "../shared";

export const cartVariantSkuSchema = z
  .string()
  .trim()
  .regex(
    productVariantSkuPattern,
    "صيغة رمز SKU غير صالحة. الصيغة المتوقعة: PROD-XXXXXXXXXX (أحرف إنجليزية كبيرة وأرقام).",
  );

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
