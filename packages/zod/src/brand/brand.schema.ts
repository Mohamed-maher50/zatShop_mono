import { z } from "zod";

import {
  ENTITY_NAME_LIMITS,
  entityIdParamsSchema,
  entityIdRequestSchema,
  imageUploadSchema,
  imageUrlSchema,
} from "../shared";

export const brandNameSchema = z
  .string()
  .trim()
  .min(
    ENTITY_NAME_LIMITS.minimum,
    `Brand name must be at least ${ENTITY_NAME_LIMITS.minimum} characters`,
  )
  .max(
    ENTITY_NAME_LIMITS.maximum,
    `Brand name must be at most ${ENTITY_NAME_LIMITS.maximum} characters`,
  );

export const brandImageSchema = imageUrlSchema;

export const brandSchema = z.object({
  image: brandImageSchema,
  name: brandNameSchema,
});

export const createBrandSchema = brandSchema;
export const updateBrandSchema = brandSchema.partial();

export const brandParamsSchema = entityIdParamsSchema;
export const brandParamsRequestSchema = entityIdRequestSchema;

export const createBrandRequestSchema = z
  .object({
    body: createBrandSchema.partial({ image: true }),
    file: imageUploadSchema.optional(),
  })
  .superRefine(({ body, file }, context) => {
    if (!body.image && !file) {
      context.addIssue({
        code: "custom",
        message: "Brand image is required",
        path: ["body", "image"],
      });
    }
  });

export const updateBrandRequestSchema = z
  .object({
    body: updateBrandSchema,
    file: imageUploadSchema.optional(),
    params: brandParamsSchema,
  })
  .superRefine(({ body, file }, context) => {
    if (Object.keys(body).length === 0 && !file) {
      context.addIssue({
        code: "custom",
        message: "Provide a brand name or image to update",
        path: ["body"],
      });
    }
  });
