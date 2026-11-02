import { z } from "zod";

export const dashboardGovernmentSchema = z.object({
  code: z.string().trim().max(32),
  name: z.string().trim().min(3).max(32),
  shappingPrice: z.coerce.number().min(5),
});

export type DashboardGovernmentInput = z.infer<
  typeof dashboardGovernmentSchema
>;
