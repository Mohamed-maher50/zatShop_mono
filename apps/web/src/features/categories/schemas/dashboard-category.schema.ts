import { z } from "zod";

export const dashboardCategorySchema = z.object({
  image: z.custom<File>(
    (value) => typeof File !== "undefined" && value instanceof File,
    "Choose a category image.",
  ).optional(),
  name: z.string().trim().min(3).max(32),
});

export type DashboardCategoryInput = z.infer<typeof dashboardCategorySchema>;
