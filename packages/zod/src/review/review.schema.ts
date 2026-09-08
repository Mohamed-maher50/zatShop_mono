import { z } from "zod";

import { entityIdParamsSchema, mongoObjectIdSchema } from "../shared";

export const reviewTextSchema = z
  .string()
  .trim()
  .min(5, "Review must be at least 5 characters");

export const reviewRatingSchema = z
  .number()
  .min(1, "Rating must be at least 1")
  .max(5, "Rating must be at most 5");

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
    message: "Provide a review or rating to update",
  });
export const updateReviewFormSchema = reviewFormSchema
  .partial()
  .extend({ productId: reviewProductSchema });

export const reviewParamsSchema = entityIdParamsSchema;

export const reviewProductParentParamsSchema = z.object({
  productId: reviewProductSchema.optional(),
});
