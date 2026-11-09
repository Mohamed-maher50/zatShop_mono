import "server-only";

import { ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { Eyebrow, Paragraph, SectionTitle } from "@/components";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { ProductCard } from "@/features/products";
import type { ProductsQuery } from "@/features/products/server";
import { getProducts } from "@/features/products/server";
import type { components } from "@/lib";
import { cn } from "@/lib/utils";

interface CollectionSectionProps {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  query: ProductsQuery;
  variant?: "grid" | "rail" | "compact";
}

export async function CollectionSection({
  id,
  eyebrow,
  title,
  description,
  query,
  variant = "grid",
}: CollectionSectionProps) {
  const t = await getTranslations("homePage.collection");
  const locale = await getLocale();
  const priceFormatter = new Intl.NumberFormat(
    locale === "ar" ? "ar-EG" : "en-EG",
    { style: "currency", currency: "EGP" },
  );
  let products: components["schemas"]["Product"][] = [];
  let error = false;

  try {
    const result = await getProducts(query);
    products = result.data ?? [];
  } catch (cause) {
    console.error("Failed to load collection products", cause);
    error = true;
  }

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-28 py-12 sm:py-16"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5 sm:mb-10">
        <div>
          <Eyebrow className="mb-3 font-medium">{eyebrow}</Eyebrow>
          <SectionTitle id={`${id}-title`}>{title}</SectionTitle>
          <Paragraph muted className="mt-3 max-w-md leading-6">
            {description}
          </Paragraph>
        </div>
        <Button variant="link" asChild className="h-auto gap-2 px-0 text-xs">
          <a href="#categories">
            {t("explore")} <ArrowUpRight className="size-4" />
          </a>
        </Button>
      </div>
      {error || products.length === 0 ? (
        <p
          role={error ? "alert" : "status"}
          className="border bg-muted/40 px-6 py-12 text-center text-sm text-muted-foreground"
        >
          {error ? t("unavailable") : t("empty")}
        </p>
      ) : variant === "rail" ? (
        <Carousel
          opts={{ align: "start" }}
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
                  imageSrc={product.imageCover.url}
                  imageAlt={product.title}
                  name={product.title}
                  amount={product.priceAfterDiscount ?? product.price}
                  price={priceFormatter.format(
                    product.priceAfterDiscount ?? product.price,
                  )}
                  rating={product.ratingsAverage ?? 0}
                  reviewCount={product.ratingsQuantity ?? 0}
                  category={
                    typeof product.category === "string"
                      ? undefined
                      : product.category.name
                  }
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
              imageSrc={product.imageCover.url}
              imageAlt={product.title}
              name={product.title}
              amount={product.priceAfterDiscount ?? product.price}
              price={priceFormatter.format(
                product.priceAfterDiscount ?? product.price,
              )}
              rating={product.ratingsAverage ?? 0}
              reviewCount={product.ratingsQuantity ?? 0}
              category={
                typeof product.category === "string"
                  ? undefined
                  : product.category.name
              }
              layout={variant === "compact" ? "compact" : "default"}
            />
          ))}
        </div>
      )}
    </section>
  );
}
