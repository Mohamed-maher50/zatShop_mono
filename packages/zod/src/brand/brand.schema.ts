import { z } from "zod";

import {
  ENTITY_NAME_LIMITS,
  entityIdParamsSchema,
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
