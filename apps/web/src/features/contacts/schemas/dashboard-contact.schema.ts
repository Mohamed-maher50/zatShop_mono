import { z } from "zod";

export const dashboardContactSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  subject: z.enum(["product", "order", "feedback", "partnership", "other"]),
  message: z.string().trim().min(1),
});

export type DashboardContactInput = z.infer<typeof dashboardContactSchema>;
