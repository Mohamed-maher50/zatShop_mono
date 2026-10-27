import { categorySchema, createCategorySchema } from "@repo/zod";
import { z } from "zod";

import { imageFileSchema } from "./uploads/imageUpload.schema.js";

const categoryImageInputSchema = z.union(
  [
    z.tuple([imageFileSchema]).transform(([file]) => ({ file })),
    createCategorySchema.shape.image,
  ],
  { error: "صورة الفئة مطلوبة: أرسل صورة واحدة أو رابط صورة صالحًا." },
);

export const createCategoryRequestSchema = categorySchema.extend({
  image: categoryImageInputSchema,
});

export const updateCategoryRequestSchema = createCategoryRequestSchema
  .partial()
  .refine((category) => Object.keys(category).length > 0, {
    message: "أدخل اسم الفئة أو صورتها لتحديثها.",
    path: ["_form"],
  });
