"use client";

import { useLocale, useTranslations } from "next-intl";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/features/products";
import { apiQuery, type paths } from "@/lib";
import { cn } from "@/lib/utils";
import { CollectionProductsSkeleton } from "./collection-products-skeleton";

type ProductsQuery = NonNullable<
  paths["/products"]["get"]["parameters"]["query"]
>;
type ProductsPage =
  paths["/products"]["get"]["responses"][200]["content"]["application/json"];

interface CollectionProductsProps {
  firstPage?: ProductsPage;
  query: ProductsQuery;
  title: string;
  variant: "grid" | "rail" | "compact";
}

export function CollectionProducts({
  firstPage,
  query,
  title,
  variant,
}: CollectionProductsProps) {
  const t = useTranslations("homePage.collection");
  const retryLabel = useTranslations("favoritesPage");
  const locale = useLocale();
  const firstPageNumber = query.page ?? 1;
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    isPending,
    isError,
    refetch,
  } = apiQuery.useInfiniteQuery(
    "get",
    "/products",
    { params: { query } },
    {
      pageParamName: "page",
      initialPageParam: firstPageNumber,
      initialData: firstPage
        ? {
            pages: [firstPage],
            pageParams: [firstPageNumber],
          }
        : undefined,
      getNextPageParam: (lastPage) =>
        lastPage.paginationResult?.nextPage ?? undefined,
      staleTime: 60_000,
    },
  );
  const products = data?.pages.flatMap((page) => page.data ?? []) ?? [];
  const priceFormatter = new Intl.NumberFormat(
    locale === "ar" ? "ar-EG" : "en-EG",
    { style: "currency", currency: "EGP" },
  );

  if (isPending)
    return (
      <div role="status" aria-label={t("loadingMore")}>
        <CollectionProductsSkeleton count={query.limit} variant={variant} />
      </div>
    );
  if (isError && !data)
    return (
      <div className="border p-6 text-center">
        <p role="alert">{t("unavailable")}</p>
        <Button
          type="button"
          variant="outline"
          onClick={() => void refetch()}
          className="mt-4"
        >
          {retryLabel("retry")}
        </Button>
      </div>
    );
  if (products.length === 0)
    return (
      <p
        role="status"
        className="border bg-muted/40 px-6 py-12 text-center text-sm text-muted-foreground"
      >
        {t("empty")}
      </p>
    );

  return (
    <>
      {variant === "rail" ? (
        <Carousel
          opts={{ align: "start", direction: locale === "ar" ? "rtl" : "ltr" }}
          aria-label={t("productsLabel", { title })}
        >
          <div className="mb-5 flex items-center justify-between gap-4">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
              {t("swipe", { count: products.length })}
            </p>
            <div className="flex gap-2">
              <CarouselPrevious className="static translate-y-0 rounded-none" />
              <CarouselNext className="static translate-y-0 rounded-none" />
            </div>
          </div>
          <CarouselContent>
            {products.map((product) => (
              <CarouselItem
                key={product._id ?? product.slug}
                className="basis-[72%] min-[420px]:basis-[46%] md:basis-1/3 lg:basis-1/4"
              >
                <ProductCard
                  id={product._id ?? product.slug}
                  href={product._id ? `/products/${product._id}` : undefined}
                  imageSrc={product.imageCover.url}
                  imageAlt={product.title}
                  name={product.title}
                  amount={product.priceAfterDiscount ?? product.price}
                  price={priceFormatter.format(
                    product.priceAfterDiscount ?? product.price,
                  )}
                  rating={product.ratingsAverage ?? 0}
                  reviewCount={product.ratingsQuantity ?? 0}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      ) : (
        <div
          className={cn(
            "grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 lg:grid-cols-4",
            variant === "compact" &&
              "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
          )}
        >
          {products.map((product) => (
            <ProductCard
              key={product._id ?? product.slug}
              id={product._id ?? product.slug}
              href={product._id ? `/products/${product._id}` : undefined}
              imageSrc={product.imageCover.url}
              imageAlt={product.title}
              name={product.title}
              amount={product.priceAfterDiscount ?? product.price}
              price={priceFormatter.format(
                product.priceAfterDiscount ?? product.price,
              )}
              rating={product.ratingsAverage ?? 0}
              reviewCount={product.ratingsQuantity ?? 0}

              layout={variant === "compact" ? "compact" : "default"}
            />
          ))}
        </div>
      )}

      {hasNextPage && (
        <div className="mt-10 flex justify-center">
          <Button
            type="button"
            variant="outline"
            disabled={isFetchingNextPage}
            onClick={() => void fetchNextPage()}
            className="min-w-40 rounded-none"
          >
            {isFetchingNextPage ? t("loadingMore") : t("loadMore")}
          </Button>
        </div>
      )}
      {isFetchNextPageError && (
        <p role="alert" className="mt-3 text-center text-sm text-destructive">
          {t("loadMoreError")}
        </p>
      )}
    </>
  );
}
