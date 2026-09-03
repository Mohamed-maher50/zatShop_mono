import { z } from "zod";

import {
  entityIdParamsSchema,
  entityIdRequestSchema,
  httpImageUrlSchema,
  mongoObjectIdSchema,
} from "../shared";

const productNumericFormSchema = z
  .union([z.number(), z.string().trim()])
  .refine(
    (value) => Number.isFinite(Number(value)) && Number(value) >= 0,
    "Value must be a non-negative number",
  );

const productStockFormSchema = productNumericFormSchema.refine(
  (value) => Number.isInteger(Number(value)),
  "Stock must be a non-negative integer",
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
    name: z.string().trim().min(1, "Option name is required"),
    type: z.enum(["color", "image", "size", "text"]).optional(),
    values: z
      .array(z.string().trim().min(1, "Option value is required"))
      .min(1, "Option values are required"),
  })
  .superRefine(({ values }, context) => {
    if (new Set(values).size !== values.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Option values must be unique",
        path: ["values"],
      });
    }
  });

export const productVariantSchema = z
  .object({
    attributes: z.record(z.string(), z.string().trim().min(1)),
    images: z.array(productImageSchema).min(1, "Variant images are required"),
    price: z.coerce.number().finite().min(0, "Price must be >= 0"),
    priceAfterDiscount: z.coerce.number().finite().min(0).optional(),
    stock: z.coerce
      .number()
      .int("Stock must be a non-negative integer")
      .min(0, "Stock must be >= 0"),
  })
  .superRefine(({ attributes, price, priceAfterDiscount }, context) => {
    if (Object.keys(attributes).length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Variant attributes are required",
        path: ["attributes"],
      });
    }

    if (priceAfterDiscount !== undefined && priceAfterDiscount >= price) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Discounted price must be less than original price",
        path: ["priceAfterDiscount"],
      });
    }
  });

export const productFormVariantSchema = z
  .object({
    attributes: z.record(z.string(), z.string().trim().min(1)),
    images: z.array(productImageSchema).min(1, "Variant images are required"),
    price: productNumericFormSchema,
    priceAfterDiscount: productNumericFormSchema.optional(),
    stock: productStockFormSchema,
  })
  .superRefine(({ attributes, price, priceAfterDiscount }, context) => {
    if (Object.keys(attributes).length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Variant attributes are required",
        path: ["attributes"],
      });
    }

    if (
      priceAfterDiscount !== undefined &&
      Number(priceAfterDiscount) >= Number(price)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Discounted price must be less than original price",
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
      message: "Option names must be unique and non-empty",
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
        message: "Each variant must define exactly one value for every option",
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
        message: "Variant attributes must match the declared option values",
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
        message: "Duplicate variant attribute combination",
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
    .min(1, "Product description is required")
    .max(2000, "Product description must be at most 2000 characters"),
  imageCover: productImageCoverSchema,
  images: z.array(productImageSchema).min(1, "At least one image is required"),
  isFreeShipping: z.boolean().optional(),
  options: z
    .array(productOptionSchema)
    .min(1, "At least one option is required"),
  ratingsAverage: z.number().min(1).max(5).optional(),
  ratingsQuantity: z.number().int().min(0).optional(),
  subcategory: z.array(mongoObjectIdSchema).min(1).optional(),
  title: z
    .string()
    .trim()
    .min(3, "Product title must be between 3 and 100 characters")
    .max(100, "Product title must be between 3 and 100 characters"),
  variants: z
    .array(productVariantSchema)
    .min(1, "At least one variant is required"),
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
      .min(1, "At least one variant is required"),
  })
  .superRefine(({ options, variants }, context) => {
    validateVariantConfiguration(options, variants, context);
  });

export const createProductSchema = productSchema;
export const updateProductSchema = z.object(productShape).partial();

export const productParamsSchema = entityIdParamsSchema;
export const productParamsRequestSchema = entityIdRequestSchema;

export const createProductRequestSchema = z.object({
  body: createProductSchema,
});

export const updateProductRequestSchema = z
  .object({
    body: updateProductSchema,
    params: productParamsSchema,
  })
  .refine(({ body }) => Object.keys(body).length > 0, {
    message: "Provide at least one product field to update",
    path: ["body"],
  });
