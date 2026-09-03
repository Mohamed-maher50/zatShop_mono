import { z } from "zod";

import { IMAGE_FIELD_NAME } from "./constants";
import {
  httpImageUrlPattern,
  imageMimeTypePattern,
  mongoObjectIdPattern,
} from "./patterns";

export const mongoObjectIdSchema = z
  .string()
  .regex(mongoObjectIdPattern, "Invalid ID format");

export const imageUrlSchema = z.url("Must be a valid URL");

export const httpImageUrlSchema = z
  .string()
  .regex(httpImageUrlPattern, "Invalid image URL");

export const imageUploadSchema = z
  .object({
    fieldname: z.literal(IMAGE_FIELD_NAME),
    mimetype: z.string().regex(imageMimeTypePattern, "File must be an image"),
  })
  .passthrough();

export const entityIdParamsSchema = z.object({
  id: mongoObjectIdSchema,
});

export const entityIdRequestSchema = z.object({
  params: entityIdParamsSchema,
});
