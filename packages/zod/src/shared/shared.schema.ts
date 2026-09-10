import { z } from "zod";

import { httpImageUrlPattern, mongoObjectIdPattern } from "./patterns";

export const mongoObjectIdSchema = z
  .string()
  .regex(mongoObjectIdPattern, "صيغة المعرّف غير صالحة.");

export const imageUrlSchema = z.url("يجب إدخال رابط صالح.");

export const httpImageUrlSchema = z
  .string()
  .refine((value) => httpImageUrlPattern.test(value), {
    message: "يجب إدخال رابط صورة صالح.",
  });

export const entityIdParamsSchema = z.object({
  id: mongoObjectIdSchema,
});
