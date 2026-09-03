import type { z } from "zod";

import type {
  brandParamsSchema,
  brandSchema,
  createBrandRequestSchema,
  createBrandSchema,
  updateBrandRequestSchema,
  updateBrandSchema,
} from "./brand.schema";

export type BrandFormValues = z.infer<typeof brandSchema>;
export type BrandParams = z.infer<typeof brandParamsSchema>;
export type CreateBrandInput = z.infer<typeof createBrandSchema>;
export type CreateBrandRequest = z.infer<typeof createBrandRequestSchema>;
export type UpdateBrandInput = z.infer<typeof updateBrandSchema>;
export type UpdateBrandRequest = z.infer<typeof updateBrandRequestSchema>;
