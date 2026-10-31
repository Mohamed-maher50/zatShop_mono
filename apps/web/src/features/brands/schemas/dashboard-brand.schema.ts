import { z } from "zod";

export const dashboardBrandSchema = z.object({
  image: z.custom<File>(
    (value) => typeof File !== "undefined" && value instanceof File,
    "Choose a brand image.",
  ).optional(),
  name: z.string().trim().min(3).max(32),
});

export type DashboardBrandInput = z.infer<typeof dashboardBrandSchema>;
