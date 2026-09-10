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

export const productOptionSchema = z
  .object({
    name: z.string().trim().min(1, "اسم الخيار مطلوب."),
    type: z.enum(["color", "image", "size", "text"]).optional(),
    values: z
      .array(z.string().trim().min(1, "قيمة الخيار مطلوبة."))
      .min(1, "يجب إدخال قيمة واحدة على الأقل للخيار."),
  })
  .superRefine(({ values }, context) => {
    if (new Set(values).size !== values.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "يجب أن تكون قيم الخيار فريدة.",
        path: ["values"],
      });
    }
  });

export const productVariantSchema = z
  .object({
    attributes: z.record(z.string(), z.string().trim().min(1)),
    images: z.array(productImageSchema).min(1, "صور المتغير مطلوبة."),
    price: z.coerce.number().finite().min(0, "يجب ألا يقل السعر عن صفر."),
    priceAfterDiscount: z.coerce.number().finite().min(0).optional(),
    stock: z.coerce
      .number()
      .int("يجب أن يكون المخزون عددًا صحيحًا غير سالب.")
      .min(0, "يجب ألا يقل المخزون عن صفر."),
  })
  .superRefine(({ attributes, price, priceAfterDiscount }, context) => {
    if (Object.keys(attributes).length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "سمات المتغير مطلوبة.",
        path: ["attributes"],
      });
    }

    if (priceAfterDiscount !== undefined && priceAfterDiscount >= price) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "يجب أن يكون السعر بعد الخصم أقل من السعر الأصلي.",
        path: ["priceAfterDiscount"],
      });
    }
  });

export const productFormVariantSchema = z
  .object({
    attributes: z.record(z.string(), z.string().trim().min(1)),
    images: z.array(productImageSchema).min(1, "صور المتغير مطلوبة."),
    price: productNumericFormSchema,
    priceAfterDiscount: productNumericFormSchema.optional(),
    stock: productStockFormSchema,
  })
  .superRefine(({ attributes, price, priceAfterDiscount }, context) => {
    if (Object.keys(attributes).length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "سمات المتغير مطلوبة.",
        path: ["attributes"],
      });
    }

    if (
      priceAfterDiscount !== undefined &&
      Number(priceAfterDiscount) >= Number(price)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "يجب أن يكون السعر بعد الخصم أقل من السعر الأصلي.",
        path: ["priceAfterDiscount"],
      });
    }
  });

const validateVariantConfiguration = (
  options: Array<{ name: string; values: string[] }>,
  variants: Array<{ attributes: Record<string, string> }>,
  context: z.RefinementCtx,
): void => {
  const optionNames = options.map((option) => option.name);

  if (new Set(optionNames).size !== optionNames.length) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "يجب أن تكون أسماء الخيارات فريدة وغير فارغة.",
      path: ["options"],
    });
    return;
  }

  const optionValues = new Map(
    options.map((option) => [option.name, new Set(option.values)]),
  );
  const combinations = new Set<string>();

  variants.forEach((variant, index) => {
    const attributeNames = Object.keys(variant.attributes);
    if (
      attributeNames.length !== optionNames.length ||
      optionNames.some((optionName) => !(optionName in variant.attributes))
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "يجب أن يحدد كل متغير قيمة واحدة لكل خيار.",
        path: ["variants", index, "attributes"],
      });
      return;
    }

    const hasInvalidValue = optionNames.some(
      (optionName) =>
        !optionValues.get(optionName)?.has(variant.attributes[optionName]),
    );
    if (hasInvalidValue) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "يجب أن تطابق سمات المتغير قيم الخيارات المعلنة.",
        path: ["variants", index, "attributes"],
      });
      return;
    }

    const combination = JSON.stringify(
      optionNames.map((optionName) => variant.attributes[optionName]),
    );
    if (combinations.has(combination)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "تركيبة سمات المتغير مكررة.",
        path: ["variants", index, "attributes"],
      });
      return;
    }

    combinations.add(combination);
  });
};

const productShape = {
  brand: mongoObjectIdSchema.optional(),
  category: mongoObjectIdSchema,
  description: z
    .string()
    .trim()
    .min(1, "وصف المنتج مطلوب.")
    .max(2000, "يجب ألا يزيد وصف المنتج عن 2000 حرف."),
  imageCover: productImageCoverSchema,
  images: z.array(productImageSchema).min(1, "يجب إدخال صورة واحدة على الأقل."),
  isFreeShipping: z.coerce.boolean().optional(),
  options: z
    .array(productOptionSchema)
    .min(1, "يجب إدخال خيار واحد على الأقل."),
  ratingsAverage: z.number().min(1).max(5).optional(),
  ratingsQuantity: z.number().int().min(0).optional(),
  subcategory: z.array(mongoObjectIdSchema).min(1).optional(),
  title: z
    .string()
    .trim()
    .min(3, "يجب ألا يقل عنوان المنتج عن 3 أحرف.")
    .max(100, "يجب ألا يزيد عنوان المنتج عن 100 حرف."),
  variants: z
    .array(productVariantSchema)
    .min(1, "يجب إدخال متغير واحد على الأقل للمنتج."),
};

export const productSchema = z
  .object(productShape)
  .superRefine(({ options, variants }, context) => {
    validateVariantConfiguration(options, variants, context);
  });

export const productFormSchema = z
  .object({
    ...productShape,
    brand: mongoObjectIdSchema,
    variants: z
      .array(productFormVariantSchema)
      .min(1, "يجب إدخال متغير واحد على الأقل للمنتج."),
  })
  .superRefine(({ options, variants }, context) => {
    validateVariantConfiguration(options, variants, context);
  });

export const createProductSchema = productSchema;
export const updateProductSchema = z
  .object(productShape)
  .partial()
  .refine((product) => Object.keys(product).length > 0, {
    message: "يجب إدخال حقل واحد على الأقل لتحديث المنتج.",
  });

export const productParamsSchema = entityIdParamsSchema;
