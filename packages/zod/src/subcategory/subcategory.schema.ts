import { z } from "zod";

import {
  entityIdParamsSchema,
  entityIdRequestSchema,
  mongoObjectIdSchema,
} from "../shared";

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
export const updateSubcategorySchema = subcategorySchema.partial();

export const subcategoryParamsSchema = entityIdParamsSchema;
export const subcategoryParamsRequestSchema = entityIdRequestSchema;

export const subcategoryParentParamsSchema = z.object({
  categoryId: mongoObjectIdSchema.optional(),
});

export const subcategoryParentParamsRequestSchema = z.object({
  params: subcategoryParentParamsSchema,
});

export const createSubcategoryRequestSchema = z.object({
  body: createSubcategorySchema,
  params: subcategoryParentParamsSchema,
});

export const updateSubcategoryRequestSchema = z
  .object({
    body: updateSubcategorySchema,
    params: subcategoryParamsSchema,
  })
  .refine(({ body }) => Object.keys(body).length > 0, {
    message: "Provide a subcategory name or category to update",
    path: ["body"],
  });
