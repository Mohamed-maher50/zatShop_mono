import type { z } from "zod";

import type {
  createProductSchema,
  productFormSchema,
  productFormVariantSchema,
  productImageSchema,
  productOptionSchema,
  productParamsSchema,
  productVariantSchema,
  updateProductSchema,
} from "./product.schema";

export type ProductFormValues = z.input<typeof productFormSchema>;
export type ProductFormVariant = z.input<typeof productFormVariantSchema>;
export type ProductImage = z.infer<typeof productImageSchema>;
export type ProductOption = z.infer<typeof productOptionSchema>;
export type ProductVariant = z.infer<typeof productVariantSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductParams = z.infer<typeof productParamsSchema>;
