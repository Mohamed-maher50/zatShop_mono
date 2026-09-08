import { z } from "zod";

import { entityIdParamsSchema, mongoObjectIdSchema } from "../shared";

export const subcategoryNameSchema = z
  .string()
  .trim()
  .min(2, "Subcategory name is required")
  .max(32, "Subcategory name must be at most 32 characters");

export const subcategoryCategorySchema = z
  .string()
  .min(1, "Please select a category")
  .pipe(mongoObjectIdSchema);

export const subcategorySchema = z.object({
  category: subcategoryCategorySchema,
  name: subcategoryNameSchema,
});

export const createSubcategorySchema = subcategorySchema;
export const updateSubcategorySchema = subcategorySchema
  .partial()
  .refine((subcategory) => Object.keys(subcategory).length > 0, {
    message: "Provide a subcategory name or category to update",
  });

export const subcategoryParamsSchema = entityIdParamsSchema;

export const subcategoryParentParamsSchema = z.object({
  categoryId: mongoObjectIdSchema.optional(),
});
