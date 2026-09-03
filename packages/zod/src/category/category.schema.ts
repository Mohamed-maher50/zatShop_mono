import { z } from "zod";

import {
  ENTITY_NAME_LIMITS,
  entityIdParamsSchema,
  entityIdRequestSchema,
  imageUploadSchema,
  httpImageUrlSchema,
} from "../shared";

export const categoryNameSchema = z
  .string()
  .trim()
  .min(
    ENTITY_NAME_LIMITS.minimum,
    `Category name must be at least ${ENTITY_NAME_LIMITS.minimum} characters`,
  )
  .max(
    ENTITY_NAME_LIMITS.maximum,
    `Category name must be at most ${ENTITY_NAME_LIMITS.maximum} characters`,
  );

export const categorySchema = z.object({
  name: categoryNameSchema,
});

export const createCategorySchema = categorySchema.extend({
  image: httpImageUrlSchema,
});

export const updateCategorySchema = categorySchema.partial().extend({
  image: httpImageUrlSchema.optional(),
});

export const categoryParamsSchema = entityIdParamsSchema;
export const categoryParamsRequestSchema = entityIdRequestSchema;

export const createCategoryRequestSchema = z.object({
  body: createCategorySchema.partial({ image: true }),
  file: imageUploadSchema,
});

export const updateCategoryRequestSchema = z
  .object({
    body: updateCategorySchema,
    file: imageUploadSchema.optional(),
    params: categoryParamsSchema,
  })
  .superRefine(({ body, file }, context) => {
    if (Object.keys(body).length === 0 && !file) {
      context.addIssue({
        code: "custom",
        message: "Provide a category name or image to update",
        path: ["body"],
      });
    }
  });
