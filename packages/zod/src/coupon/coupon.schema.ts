import { z } from "zod";

import { entityIdParamsSchema } from "../shared";

export const couponNameSchema = z
  .string()
  .trim()
  .min(2, "Coupon name is required")
  .max(32, "Coupon name must be at most 32 characters");

export const couponDiscountSchema = z
  .number()
  .min(1, "Discount must be at least 1%")
  .max(100, "Discount cannot exceed 100%");

export const couponExpirySchema = z
  .string()
  .trim()
  .min(1, "Coupon expiration date is required")
  .refine(
    (value) => !Number.isNaN(Date.parse(value)),
    "Coupon expiration date must be valid",
  );

export const couponSchema = z.object({
  active: z.boolean(),
  discount: couponDiscountSchema,
  expire: couponExpirySchema,
  name: couponNameSchema,
});

export const createCouponSchema = couponSchema.partial({ active: true });
export const updateCouponSchema = couponSchema
  .partial()
  .refine((coupon) => Object.keys(coupon).length > 0, {
    message: "Provide at least one coupon field to update",
  });

export const couponParamsSchema = entityIdParamsSchema;
