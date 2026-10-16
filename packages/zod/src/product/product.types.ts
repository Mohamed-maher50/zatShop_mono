import type { z } from "zod";

import type {
  createProductSchema,
  productFormSchema,
  productImageSchema,
  productParamsSchema,
  updateProductSchema,
} from "./product.schema";

export type ProductFormValues = z.input<typeof productFormSchema>;
export type ProductImage = z.infer<typeof productImageSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductParams = z.infer<typeof productParamsSchema>;
