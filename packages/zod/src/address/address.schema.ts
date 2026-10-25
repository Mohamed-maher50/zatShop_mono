import { z } from "zod";

import { mongoObjectIdSchema } from "../shared";
import { egyptianPhoneSchema } from "../user";

export const addressCityIdSchema = mongoObjectIdSchema;
export const addressGovernorateIdSchema = mongoObjectIdSchema;

export const addressSchema = z.object({
  address: z
    .string({ error: "العنوان مطلوب." })
    .trim()
    .min(5, "يجب ألا يقل العنوان عن 5 أحرف.")
    .max(300, "يجب ألا يزيد العنوان عن 300 حرف."),
  apartment: z
    .string()
    .trim()
    .max(100, "يجب ألا يزيد وصف الشقة عن 100 حرف.")
    .optional(),
  city: addressCityIdSchema,
  fullName: z
    .string({ error: "الاسم الكامل مطلوب." })
    .trim()
    .min(3, "يجب ألا يقل الاسم الكامل عن 3 أحرف.")
    .max(200, "يجب ألا يزيد الاسم الكامل عن 200 حرف."),
  governorate: addressGovernorateIdSchema,
  isDefault: z.boolean().optional(),
  phone: egyptianPhoneSchema,
});

export const createAddressSchema = addressSchema;
export const updateAddressSchema = addressSchema
  .partial()
  .refine((address) => Object.keys(address).length > 0, {
    message: "يجب إدخال حقل واحد على الأقل لتحديث العنوان.",
  });

export const addressParamsSchema = z.object({
  addressId: mongoObjectIdSchema,
});
