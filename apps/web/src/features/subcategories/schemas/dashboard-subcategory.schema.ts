import { z } from "zod";

export const dashboardSubcategorySchema = z.object({
  name: z.string().trim().min(3).max(32),
  category: z.string().min(1),
});

export type DashboardSubcategoryInput = z.infer<typeof dashboardSubcategorySchema>;
