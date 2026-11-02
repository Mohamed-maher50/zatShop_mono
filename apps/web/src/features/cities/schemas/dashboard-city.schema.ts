import { z } from "zod";

export const dashboardCitySchema = z.object({
  governmentId: z.string().trim().min(1),
  isActive: z.boolean(),
  name: z.string().trim().min(3).max(32),
});

export type DashboardCityInput = z.infer<typeof dashboardCitySchema>;
