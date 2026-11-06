import { z } from "zod";

export const dashboardCategorySchema = z.object({
  image: z
    .custom<File>(
      (value) =>
        typeof File !== "undefined" &&
        value instanceof File &&
        value.type.startsWith("image/") &&
        value.size > 0 &&
        value.size <= 5 * 1024 * 1024,
      "Choose a category image.",
    )
    .optional(),
  name: z.string().trim().min(3).max(32),
});

export type DashboardCategoryInput = z.infer<typeof dashboardCategorySchema>;
