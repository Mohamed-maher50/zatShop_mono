import { z } from "zod";

import { entityIdParamsSchema } from "../shared";

export const couponNameSchema = z
  .string()
  .trim()
  .min(2, "اسم الكوبون مطلوب.")
  .max(32, "يجب ألا يزيد اسم الكوبون عن 32 حرفًا.");

export const couponDiscountSchema = z
  .number()
  .min(1, "يجب ألا تقل قيمة الخصم عن 1.");

export const couponTypeSchema = z.enum(["fixed", "percentage"]);

export const couponExpirySchema = z
  .string()
  .trim()
  .min(1, "تاريخ انتهاء الكوبون مطلوب.")
  .refine(
    (value) => !Number.isNaN(Date.parse(value)),
    "يجب أن يكون تاريخ انتهاء الكوبون صالحًا.",
  );

const couponFieldsSchema = z.object({
  active: z.boolean(),
  discount: couponDiscountSchema,
  expire: couponExpirySchema,
  name: couponNameSchema,
  type: couponTypeSchema.optional(),
});

const validatePercentageDiscount = (
  coupon: { discount?: number; type?: z.infer<typeof couponTypeSchema> },
  context: z.RefinementCtx,
) => {
  if (
    coupon.discount !== undefined &&
    coupon.type !== "fixed" &&
    coupon.discount > 100
  ) {
    context.addIssue({
      code: "custom",
      message: "لا يمكن أن تزيد نسبة الخصم عن 100٪.",
      path: ["discount"],
    });
  }
};

export const couponSchema = couponFieldsSchema.superRefine(
  validatePercentageDiscount,
);

export const createCouponSchema = couponFieldsSchema
  .partial({ active: true })
  .superRefine(validatePercentageDiscount);
export const updateCouponSchema = couponFieldsSchema
  .partial()
  .superRefine((coupon, context) => {
    // The stored type is needed when a partial update omits it.
    if (coupon.type !== undefined) validatePercentageDiscount(coupon, context);
  })
  .refine((coupon) => Object.keys(coupon).length > 0, {
    message: "يجب إدخال حقل واحد على الأقل لتحديث الكوبون.",
  });

export const couponParamsSchema = entityIdParamsSchema;
