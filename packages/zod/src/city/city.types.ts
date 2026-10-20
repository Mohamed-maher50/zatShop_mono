import type { z } from "zod";

import type {
  cityGovernmentIdSchema,
  cityNameSchema,
  cityParamsSchema,
  citySchema,
  createCitySchema,
  updateCitySchema,
} from "./city.schema";

export type City = z.infer<typeof citySchema>;
export type CityGovernmentId = z.infer<typeof cityGovernmentIdSchema>;
export type CityName = z.infer<typeof cityNameSchema>;
export type CreateCityInput = z.infer<typeof createCitySchema>;
export type UpdateCityInput = z.infer<typeof updateCitySchema>;
export type CityParams = z.infer<typeof cityParamsSchema>;
