import type { z } from "zod";

import type {
  createReviewRequestSchema,
  createReviewSchema,
  reviewFormSchema,
  reviewParamsSchema,
  reviewProductParentParamsSchema,
  reviewSchema,
  updateReviewFormSchema,
  updateReviewRequestSchema,
  updateReviewSchema,
} from "./review.schema";

export type ReviewFormValues = z.infer<typeof reviewFormSchema>;
export type UpdateReviewFormValues = z.infer<typeof updateReviewFormSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
export type ReviewParams = z.infer<typeof reviewParamsSchema>;
export type ReviewProductParentParams = z.infer<
  typeof reviewProductParentParamsSchema
>;
export type CreateReviewRequest = z.infer<typeof createReviewRequestSchema>;
export type UpdateReviewRequest = z.infer<typeof updateReviewRequestSchema>;
