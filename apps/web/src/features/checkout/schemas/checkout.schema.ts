import { z } from "zod";
import { addressSchema, contactSchema } from "@/features/account";

export const checkoutSchema = contactSchema.merge(addressSchema).extend({
  delivery: z.enum(["standard", "express"]),
  payment: z.literal("cash-on-delivery"),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;
