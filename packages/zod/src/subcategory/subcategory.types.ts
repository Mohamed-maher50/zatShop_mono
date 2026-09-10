import type { z } from "zod";

import type {
  createSubcategorySchema,
  subcategoryParamsSchema,
  subcategoryParentParamsSchema,
  subcategorySchema,
  updateSubcategorySchema,
} from "./subcategory.schema";

export type SubcategoryFormValues = z.infer<typeof subcategorySchema>;
export type CreateSubcategoryInput = z.infer<typeof createSubcategorySchema>;
export type UpdateSubcategoryInput = z.infer<typeof updateSubcategorySchema>;
export type SubcategoryParams = z.infer<typeof subcategoryParamsSchema>;
export type SubcategoryParentParams = z.infer<
  typeof subcategoryParentParamsSchema
>;
