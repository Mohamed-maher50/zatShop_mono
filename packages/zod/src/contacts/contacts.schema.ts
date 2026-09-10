import { z } from "zod";
import { mongoObjectIdSchema } from "../shared";

export const createContactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "يجب ألا يقل الاسم عن حرفين.")
    .max(100, "يجب ألا يزيد الاسم عن 100 حرف."),
  email: z.email(),
  subject: z.enum(["product", "order", "feedback", "partnership", "other"]),
  message: z
    .string()
    .trim()
    .min(10, "يجب ألا تقل الرسالة عن 10 أحرف.")
    .max(1000, "يجب ألا تزيد الرسالة عن 1000 حرف."),
});
export const updateContactSchema = createContactSchema
  .partial()
  .refine((contact) => Object.keys(contact).length > 0, {
    message: "يجب إدخال حقل واحد على الأقل لتحديث رسالة التواصل.",
  });

export const contactParamsSchema = z.object({ id: mongoObjectIdSchema });

export const contactStatusSchema = z.object({
  status: z.enum(["open", "closed"]),
});
