import { z } from "zod";

export const dashboardCouponSchema = z
  .object({
    active: z.boolean(),
    discount: z.coerce.number().min(1),
    expire: z
      .string()
      .trim()
      .min(1)
      .refine((value) => !Number.isNaN(Date.parse(value))),
    name: z.string().trim().min(2).max(32),
    type: z.enum(["fixed", "percentage"]),
  })
  .superRefine(({ discount, type }, context) => {
    if (type === "percentage" && discount > 100) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Percentage discounts cannot exceed 100%.",
        path: ["discount"],
      });
    }
  });

export type DashboardCouponInput = z.infer<typeof dashboardCouponSchema>;
