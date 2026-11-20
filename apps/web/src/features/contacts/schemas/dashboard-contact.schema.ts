import { createContactSchema } from "@repo/zod";
import type { CreateContactInput } from "@repo/zod";

export const dashboardContactSchema = createContactSchema;

export type DashboardContactInput = CreateContactInput;
