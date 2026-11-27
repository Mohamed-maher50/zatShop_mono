"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { apiClient } from "@/lib";
import {
  reviewFormSchema,
  type ReviewFormInput,
} from "../schemas/review-form.schema";

export function useReviewForm(productId: string) {
  const t = useTranslations("productDetails.reviews");
  const queryClient = useQueryClient();
  const form = useForm<ReviewFormInput>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: { rating: 5, review: "" },
  });

  async function submit(values: ReviewFormInput) {
    try {
      const { error, response } = await apiClient.POST("/reviews", {
        body: {
          product: productId,
          rating: values.rating,
          review: values.review,
        },
      });
      if (error || !response.ok) {
        toast.error(
          response.status === 400 ? t("duplicateError") : t("submitError"),
        );
        return;
      }
      form.reset();
      await queryClient.invalidateQueries({ queryKey: ["get", "/reviews"] });
      toast.success(t("submitSuccess"));
    } catch {
      toast.error(t("submitError"));
    }
  }

  return { form, onSubmit: form.handleSubmit(submit) };
}
