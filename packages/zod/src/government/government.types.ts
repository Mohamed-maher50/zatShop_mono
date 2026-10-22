import type { z } from "zod";

import type {
  createGovernmentSchema,
  governmentCodeSchema,
  governmentNameSchema,
  governmentParamsSchema,
  governmentSchema,
  updateGovernmentSchema,
} from "./government.schema";

export type Government = z.infer<typeof governmentSchema>;
export type GovernmentCode = z.infer<typeof governmentCodeSchema>;
export type GovernmentName = z.infer<typeof governmentNameSchema>;
export type CreateGovernmentInput = z.infer<typeof createGovernmentSchema>;
export type UpdateGovernmentInput = z.infer<typeof updateGovernmentSchema>;
export type GovernmentParams = z.infer<typeof governmentParamsSchema>;
