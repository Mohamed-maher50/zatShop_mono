import { z } from "zod";

import {
  ENTITY_NAME_LIMITS,
  entityIdParamsSchema,
  mongoObjectIdPattern,
} from "../shared";

export const cityNameSchema = z
  .string({ error: "اسم المدينة مطلوب." })
  .trim()
  .min(ENTITY_NAME_LIMITS.minimum, "يجب ألا يقل اسم المدينة عن 3 أحرف.")
  .max(ENTITY_NAME_LIMITS.maximum, "يجب ألا يزيد اسم المدينة عن 32 حرفًا.");

export const cityGovernmentIdSchema = z
  .string({ error: "المحافظة مطلوبة للمدينة." })
  .regex(mongoObjectIdPattern, "معرّف المحافظة غير صالح.");

export const citySchema = z.object({
  government_id: cityGovernmentIdSchema,
  isActive: z
    .boolean({ error: "حالة تفعيل المدينة يجب أن تكون صحيحة أو خاطئة." })
    .optional(),
  name: cityNameSchema,
});

export const createCitySchema = citySchema;
export const updateCitySchema = citySchema
  .partial()
  .refine((city) => Object.keys(city).length > 0, {
    message: "يجب إدخال حقل واحد على الأقل لتحديث المدينة.",
  });

export const cityParamsSchema = entityIdParamsSchema;
