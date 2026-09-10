import { z } from "zod";

import { entityIdParamsSchema, mongoObjectIdSchema } from "../shared";

export const reviewTextSchema = z
  .string()
  .trim()
  .min(5, "يجب ألا تقل المراجعة عن 5 أحرف.");

export const reviewRatingSchema = z
  .number()
  .min(1, "يجب ألا يقل التقييم عن 1.")
  .max(5, "يجب ألا يزيد التقييم عن 5.");

export const reviewProductSchema = mongoObjectIdSchema;
export const reviewUserSchema = mongoObjectIdSchema.pipe(
  z.transform((id) => id.toString()),
);

export const reviewSchema = z.object({
  rating: reviewRatingSchema,
  review: reviewTextSchema,
});

export const reviewFormSchema = reviewSchema.extend({
  productId: reviewProductSchema,
});

export const createReviewSchema = reviewSchema.extend({
  product: reviewProductSchema,
  user: reviewUserSchema,
});

export const updateReviewSchema = reviewSchema
  .partial()
  .refine((review) => Object.keys(review).length > 0, {
    message: "يجب إدخال مراجعة أو تقييم لتحديثه.",
  });
export const updateReviewFormSchema = reviewFormSchema
  .partial()
  .extend({ productId: reviewProductSchema });

export const reviewParamsSchema = entityIdParamsSchema;

export const reviewProductParentParamsSchema = z.object({
  productId: reviewProductSchema.optional(),
});
