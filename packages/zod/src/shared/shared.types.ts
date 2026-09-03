import type { z } from "zod";

import type {
  entityIdParamsSchema,
  imageUploadSchema,
} from "./shared.schema";

export type EntityIdParams = z.infer<typeof entityIdParamsSchema>;
export type ImageUpload = z.infer<typeof imageUploadSchema>;
