import { z } from "zod";

import { httpImageUrlPattern, mongoObjectIdPattern } from "./patterns";

export const mongoObjectIdSchema = z
  .string()
  .regex(mongoObjectIdPattern, "Invalid ID format");

export const imageUrlSchema = z.url("Must be a valid URL");

export const httpImageUrlSchema = z
  .string()
  .refine((value) => httpImageUrlPattern.test(value), {
    message: "validation.invalidValue",
  });

export const entityIdParamsSchema = z.object({
  id: mongoObjectIdSchema,
});
