import { z } from "zod";

import { entityIdParamsSchema } from "../shared";

export const couponNameSchema = z
  .string()
  .trim()
  .min(2, "اسم الكوبون مطلوب.")
  .max(32, "يجب ألا يزيد اسم الكوبون عن 32 حرفًا.");

export const couponDiscountSchema = z
  .number()
  .min(1, "يجب ألا تقل نسبة الخصم عن 1٪.")
  .max(100, "لا يمكن أن تزيد نسبة الخصم عن 100٪.");

export const couponExpirySchema = z
  .string()
  .trim()
  .min(1, "تاريخ انتهاء الكوبون مطلوب.")
  .refine(
    (value) => !Number.isNaN(Date.parse(value)),
    "يجب أن يكون تاريخ انتهاء الكوبون صالحًا.",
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
    message: "يجب إدخال حقل واحد على الأقل لتحديث الكوبون.",
  });

export const couponParamsSchema = entityIdParamsSchema;
