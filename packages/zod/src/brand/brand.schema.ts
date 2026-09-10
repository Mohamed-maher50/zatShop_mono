import { z } from "zod";

import {
  ENTITY_NAME_LIMITS,
  entityIdParamsSchema,
  imageUrlSchema,
} from "../shared";

export const brandNameSchema = z
  .string()
  .trim()
  .min(
    ENTITY_NAME_LIMITS.minimum,
    `يجب ألا يقل اسم العلامة التجارية عن ${ENTITY_NAME_LIMITS.minimum} أحرف.`,
  )
  .max(
    ENTITY_NAME_LIMITS.maximum,
    `يجب ألا يزيد اسم العلامة التجارية عن ${ENTITY_NAME_LIMITS.maximum} حرفًا.`,
  );

export const brandImageSchema = imageUrlSchema;

export const brandSchema = z.object({
  image: brandImageSchema,
  name: brandNameSchema,
});

export const createBrandSchema = brandSchema;
export const updateBrandSchema = brandSchema.partial();

export const brandParamsSchema = entityIdParamsSchema;
