import { z } from "zod";

import {
  ENTITY_NAME_LIMITS,
  entityIdParamsSchema,
  httpImageUrlSchema,
} from "../shared";

export const categoryNameSchema = z
  .string()
  .trim()
  .min(ENTITY_NAME_LIMITS.minimum)
  .max(ENTITY_NAME_LIMITS.maximum);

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
