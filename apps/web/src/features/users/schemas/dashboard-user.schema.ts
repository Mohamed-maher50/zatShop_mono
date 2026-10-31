import { z } from "zod";

export const dashboardUserSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z.string().trim(),
  role: z.enum(["user", "manager", "admin"]),
  password: z.string(),
  passwordConfirm: z.string(),
}).refine(({ password, passwordConfirm }) => password === passwordConfirm, {
  path: ["passwordConfirm"],
  message: "Passwords do not match.",
});

export type DashboardUserInput = z.infer<typeof dashboardUserSchema>;
