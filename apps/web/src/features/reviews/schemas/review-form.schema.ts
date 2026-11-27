import { reviewSchema, type ReviewFormValues } from "@repo/zod";

export const reviewFormSchema = reviewSchema;
export type ReviewFormInput = Pick<ReviewFormValues, "rating" | "review">;
