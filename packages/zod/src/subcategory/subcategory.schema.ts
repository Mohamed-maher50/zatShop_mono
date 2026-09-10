import { z } from "zod";

import { entityIdParamsSchema, mongoObjectIdSchema } from "../shared";

export const subcategoryNameSchema = z
  .string()
  .trim()
  .min(2, "اسم الفئة الفرعية مطلوب.")
  .max(32, "يجب ألا يزيد اسم الفئة الفرعية عن 32 حرفًا.");

export const subcategoryCategorySchema = z
  .string()
  .min(1, "يرجى اختيار فئة.")
  .pipe(mongoObjectIdSchema);

export const subcategorySchema = z.object({
  category: subcategoryCategorySchema,
  name: subcategoryNameSchema,
});

export const createSubcategorySchema = subcategorySchema;
export const updateSubcategorySchema = subcategorySchema
  .partial()
  .refine((subcategory) => Object.keys(subcategory).length > 0, {
    message: "يجب إدخال اسم الفئة الفرعية أو الفئة لتحديثه.",
  });

export const subcategoryParamsSchema = entityIdParamsSchema;

export const subcategoryParentParamsSchema = z.object({
  categoryId: mongoObjectIdSchema.optional(),
});
