import {
  productDetailsSchema,
  productImageCoverSchema,
  productImagesSchema,
  updateProductDetailsSchema,
} from "@repo/zod";
import { z } from "zod";

import { productImageUploadSchema } from "./uploads/imageUpload.schema.js";

const formNumberSchema = z
  .union([z.number(), z.string().trim().min(1, "أدخل قيمة رقمية.")])
  .pipe(z.coerce.number());

const formFieldsSchema = z.looseObject({
  isFreeShipping: z
    .union([
      z.boolean(),
      z.enum(["true", "false"]).transform((value) => value === "true"),
    ])
    .optional(),
  price: formNumberSchema.optional(),
  priceAfterDiscount: formNumberSchema.optional(),
  ratingsAverage: formNumberSchema.optional(),
  ratingsQuantity: formNumberSchema.optional(),
  sold: formNumberSchema.optional(),
  stock: formNumberSchema.optional(),
  subcategory: z
    .union([z.string().transform((value) => [value]), z.array(z.unknown())])
    .optional(),
});

const normalizeFormFields = (input: unknown, context: z.RefinementCtx) => {
  const result = formFieldsSchema.safeParse(input);

  if (result.success) return result.data;

  for (const issue of result.error.issues) {
    context.addIssue({ ...issue });
  }

  return z.NEVER;
};

const imageCoverInputSchema = z.union(
  [
    productImageUploadSchema.shape.imageCover.transform(([file]) => ({ file })),
    productImageCoverSchema,
  ],
  { error: "أرسل صورة غلاف واحدة أو بيانات صورتها." },
);

const imagesInputSchema = z.union(
  [
    productImageUploadSchema.shape.images.transform((files) => ({ files })),
    productImagesSchema.min(1, "أرسل صورة منتج واحدة على الأقل."),
  ],
  { error: "أرسل من صورة إلى خمس صور للمنتج أو بيانات الصور." },
);

export const createProductRequestSchema = z.preprocess(
  normalizeFormFields,
  productDetailsSchema.extend({
    imageCover: imageCoverInputSchema,
    images: imagesInputSchema,
  }),
);

export const updateProductRequestSchema = z.preprocess(
  normalizeFormFields,
  updateProductDetailsSchema
    .extend({
      imageCover: imageCoverInputSchema.optional(),
      images: imagesInputSchema.optional(),
    })
    .refine((product) => Object.keys(product).length > 0, {
      message: "يجب إدخال حقل واحد على الأقل لتحديث المنتج.",
    }),
);
