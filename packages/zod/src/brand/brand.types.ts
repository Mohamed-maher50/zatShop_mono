import type { z } from "zod";

import type {
  brandParamsSchema,
  brandSchema,
  createBrandSchema,
  updateBrandSchema,
} from "./brand.schema";

export type BrandFormValues = z.infer<typeof brandSchema>;
export type BrandParams = z.infer<typeof brandParamsSchema>;
export type CreateBrandInput = z.infer<typeof createBrandSchema>;
export type UpdateBrandInput = z.infer<typeof updateBrandSchema>;
