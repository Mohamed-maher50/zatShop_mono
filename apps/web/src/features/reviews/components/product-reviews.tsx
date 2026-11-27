"use client";

import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { Star } from "lucide-react";

import {
  Button,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Textarea,
} from "@/components/ui";
import { Link } from "@/lib/navigation";
import { apiQuery, cn } from "@/lib";
import { useReviewForm } from "../hooks/use-review-form";

export function ProductReviews({ productId }: { productId: string }) {
  const t = useTranslations("productDetails.reviews");
  const locale = useLocale();
  const { status, data: session } = useSession();
  const { form, onSubmit } = useReviewForm(productId);
  const reviews = apiQuery.useQuery("get", "/reviews", {
    params: { query: { product: productId, limit: 100, sort: "-createdAt" } },
  });
  const dateFormatter = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
  });

  return (
    <section
      aria-labelledby="product-reviews"
      className="mt-16 border-t pt-8 sm:mt-24"
    >
      <div className="flex items-center justify-between gap-4">
        <h2
          id="product-reviews"
          className="text-xs font-medium uppercase tracking-[0.18em]"
        >
          {t("title")}
        </h2>
        <span className="text-xs text-muted-foreground">
          {reviews.data?.results ?? 0}
        </span>
      </div>
      {reviews.isPending ? (
        <p className="mt-8 text-sm text-muted-foreground">{t("loading")}</p>
      ) : reviews.isError ? (
        <p className="mt-8 text-sm text-destructive">{t("loadError")}</p>
      ) : reviews.data?.data?.length ? (
        <Carousel
          opts={{ align: "start", direction: locale === "ar" ? "rtl" : "ltr" }}
          className="mt-8"
        >
          <CarouselContent className="-ms-4 items-stretch">
            {reviews.data.data.map((review, index) => (
              <CarouselItem
                key={review._id ?? index}
                className="basis-full ps-4 md:basis-1/2 lg:basis-1/3"
              >
                <article className="flex h-full flex-col border p-6">
                  <div
                    className="flex gap-1"
                    role="img"
                    aria-label={t("ratingValue", {
                      rating: review.rating ?? 0,
                    })}
                  >
                    {Array.from({ length: 5 }, (_, star) => (
                      <Star
                        key={star}
                        aria-hidden="true"
                        className={cn(
                          "size-4",
                          star < (review.rating ?? 0)
                            ? "fill-current"
                            : "text-muted-foreground/40",
                        )}
                      />
                    ))}
                  </div>
                  <p className="mt-5 flex-1 whitespace-pre-line text-sm leading-7">
                    {review.review}
                  </p>
                  <div className="mt-6 flex items-center justify-between gap-3 border-t pt-4 text-xs text-muted-foreground">
                    <span>
                      {typeof review.user === "string"
                        ? t("customer")
                        : (review.user.name ?? t("customer"))}
                    </span>
                    {review.createdAt && (
                      <time dateTime={review.createdAt}>
                        {dateFormatter.format(new Date(review.createdAt))}
                      </time>
                    )}
                  </div>
                </article>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="mt-6 flex justify-end gap-2">
            <CarouselPrevious
              className="static translate-y-0"
              aria-label={t("previous")}
            />
            <CarouselNext
              className="static translate-y-0"
              aria-label={t("next")}
            />
          </div>
        </Carousel>
      ) : (
        <p className="mt-8 text-sm text-muted-foreground">{t("empty")}</p>
      )}

      <div className="mt-12 max-w-xl border-t pt-8">
        <h3 className="text-lg font-medium">{t("formTitle")}</h3>
        {status === "unauthenticated" ? (
          <p className="mt-4 text-sm text-muted-foreground">
            <Link
              href={`/auth/signin?callbackUrl=/products/${productId}`}
              className="underline underline-offset-4"
            >
              {t("signIn")}
            </Link>
          </p>
        ) : status === "authenticated" && session.user.role === "user" ? (
          <Form {...form}>
            <form onSubmit={onSubmit} className="mt-6 space-y-5">
              <FormField
                control={form.control}
                name="rating"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("rating")}</FormLabel>
                    <FormControl>
                      <select
                        value={field.value}
                        onChange={(event) =>
                          field.onChange(Number(event.target.value))
                        }
                        className="mt-2 h-11 w-full border bg-background px-3 text-sm"
                        aria-invalid={!!form.formState.errors.rating}
                      >
                        {[5, 4, 3, 2, 1].map((rating) => (
                          <option key={rating} value={rating}>
                            {t("ratingValue", { rating })}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="review"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("review")}</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={5}
                        className="mt-2 resize-y rounded-none"
                        aria-invalid={!!form.formState.errors.review}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? t("submitting") : t("submit")}
              </Button>
            </form>
          </Form>
        ) : null}
      </div>
    </section>
  );
}
