import { z } from "zod";

import {
  entityIdParamsSchema,
  httpImageUrlSchema,
  mongoObjectIdSchema,
} from "../shared";

const productNumericFormSchema = z
  .union([z.number(), z.string().trim()])
  .refine(
    (value) => Number.isFinite(Number(value)) && Number(value) >= 0,
    "يجب أن تكون القيمة رقمًا غير سالب.",
  );

const productStockFormSchema = productNumericFormSchema.refine(
  (value) => Number.isInteger(Number(value)),
  "يجب أن يكون المخزون عددًا صحيحًا غير سالب.",
);

export const productImageSchema = z.object({
  alt: z.string().trim().optional(),
  id: z.string().optional(),
  url: httpImageUrlSchema,
});

export const productImagesSchema = z.array(productImageSchema);

export const productImageCoverSchema = productImageSchema.pick({
  id: true,
  url: true,
});

const productShape = {
  brand: mongoObjectIdSchema.optional(),
  category: mongoObjectIdSchema,
  description: z
    .string()
    .trim()
    .min(1, "وصف المنتج مطلوب.")
    .max(2000, "يجب ألا يزيد وصف المنتج عن 2000 حرف."),
  discountType: z.enum(["fixed", "percentage"]).optional(),
  imageCover: productImageCoverSchema,
  images: z.array(productImageSchema).default([]),
  isFreeShipping: z.coerce.boolean().optional(),
  price: z.number().finite().min(0, "يجب ألا يقل السعر عن صفر."),
  priceAfterDiscount: z.number().finite().min(0).nullable().optional(),
  ratingsAverage: z.number().min(1).max(5).optional(),
  ratingsQuantity: z.number().int().min(0).optional(),
  sold: z.number().int().min(0).optional(),
  stock: z.number().int().min(0, "يجب ألا يقل المخزون عن صفر."),
  subcategory: z.array(mongoObjectIdSchema).min(1).optional(),
  title: z
    .string()
    .trim()
    .min(3, "يجب ألا يقل عنوان المنتج عن 3 أحرف.")
    .max(100, "يجب ألا يزيد عنوان المنتج عن 100 حرف."),
};

const validateDiscountedPrice = (
  {
    price,
    priceAfterDiscount,
  }: { price: number | string; priceAfterDiscount?: number | string | null },
  context: z.RefinementCtx,
): void => {
  if (
    priceAfterDiscount != null &&
    Number(priceAfterDiscount) >= Number(price)
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "يجب أن يكون السعر بعد الخصم أقل من السعر الأصلي.",
      path: ["priceAfterDiscount"],
    });
  }
};

export const productSchema = z
  .object(productShape)
  .superRefine(validateDiscountedPrice);

export const productFormSchema = z
  .object({
    ...productShape,
    brand: mongoObjectIdSchema,
    price: productNumericFormSchema,
    priceAfterDiscount: productNumericFormSchema.optional(),
    stock: productStockFormSchema,
  })
  .superRefine(validateDiscountedPrice);

export const createProductSchema = productSchema;
export const updateProductSchema = z
  .object(productShape)
  .partial()
  .refine((product) => Object.keys(product).length > 0, {
    message: "يجب إدخال حقل واحد على الأقل لتحديث المنتج.",
  });

export const productParamsSchema = entityIdParamsSchema;
