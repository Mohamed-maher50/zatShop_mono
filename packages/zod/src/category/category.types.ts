import type { z } from "zod";

import type {
  categoryParamsSchema,
  categorySchema,
  createCategoryRequestSchema,
  createCategorySchema,
  updateCategoryRequestSchema,
  updateCategorySchema,
} from "./category.schema";

export type CategoryFormValues = z.infer<typeof categorySchema>;
export type CategoryParams = z.infer<typeof categoryParamsSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type CreateCategoryRequest = z.infer<typeof createCategoryRequestSchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type UpdateCategoryRequest = z.infer<typeof updateCategoryRequestSchema>;
