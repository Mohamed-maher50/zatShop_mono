import type { z } from "zod";

import type {
  categoryParamsSchema,
  categorySchema,
  createCategorySchema,
  updateCategorySchema,
} from "./category.schema";

export type CategoryFormValues = z.infer<typeof categorySchema>;
export type CategoryParams = z.infer<typeof categoryParamsSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
