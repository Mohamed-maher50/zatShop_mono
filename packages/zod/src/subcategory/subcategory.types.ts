import type { z } from "zod";

import type {
  createSubcategoryRequestSchema,
  createSubcategorySchema,
  subcategoryParamsSchema,
  subcategoryParentParamsSchema,
  subcategorySchema,
  updateSubcategoryRequestSchema,
  updateSubcategorySchema,
} from "./subcategory.schema";

export type SubcategoryFormValues = z.infer<typeof subcategorySchema>;
export type CreateSubcategoryInput = z.infer<typeof createSubcategorySchema>;
export type UpdateSubcategoryInput = z.infer<typeof updateSubcategorySchema>;
export type SubcategoryParams = z.infer<typeof subcategoryParamsSchema>;
export type SubcategoryParentParams = z.infer<
  typeof subcategoryParentParamsSchema
>;
export type CreateSubcategoryRequest = z.infer<
  typeof createSubcategoryRequestSchema
>;
export type UpdateSubcategoryRequest = z.infer<
  typeof updateSubcategoryRequestSchema
>;
