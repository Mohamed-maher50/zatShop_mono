import { z } from "zod";

import { ENTITY_NAME_LIMITS, entityIdParamsSchema } from "../shared";

export const governmentNameSchema = z
  .string({ error: "اسم المحافظة مطلوب." })
  .trim()
  .min(ENTITY_NAME_LIMITS.minimum, "يجب ألا يقل اسم المحافظة عن 3 أحرف.")
  .max(ENTITY_NAME_LIMITS.maximum, "يجب ألا يزيد اسم المحافظة عن 32 حرفًا.");

export const governmentCodeSchema = z
  .string({ error: "رمز المحافظة يجب أن يكون نصًا." })
  .trim()
  .min(1, "رمز المحافظة مطلوب.")
  .max(32, "يجب ألا يزيد رمز المحافظة عن 32 حرفًا.");

export const governmentSchema = z.object({
  code: governmentCodeSchema.optional(),
  isActive: z
    .boolean({ error: "حالة تفعيل المحافظة يجب أن تكون صحيحة أو خاطئة." })
    .optional(),
  name: governmentNameSchema,
  shappingPrice: z.number().min(5, {
    error: "رسوم الشحن مفرض اكتر من كده",
  }),
});

export const createGovernmentSchema = governmentSchema;
export const updateGovernmentSchema = governmentSchema
  .partial()
  .refine((government) => Object.keys(government).length > 0, {
    message: "يجب إدخال حقل واحد على الأقل لتحديث المحافظة.",
  });

export const governmentParamsSchema = entityIdParamsSchema;
