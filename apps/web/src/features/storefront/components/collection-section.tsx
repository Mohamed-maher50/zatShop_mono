import { ArrowUpRight } from "lucide-react";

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
import type { CollectionProduct } from "@/features/products";
import { cn } from "@/lib/utils";

interface CollectionSectionProps {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  products: readonly CollectionProduct[];
  error?: boolean;
  variant?: "grid" | "rail" | "compact";
  direction?: "ltr" | "rtl";
}

export function CollectionSection({
  id,
  eyebrow,
  title,
  description,
  products,
  error = false,
  variant = "grid",
  direction = "ltr",
}: CollectionSectionProps) {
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
            Explore collections <ArrowUpRight className="size-4" />
          </a>
        </Button>
      </div>
      {error || products.length === 0 ? (
        <p
          role={error ? "alert" : "status"}
          className="border bg-muted/40 px-6 py-12 text-center text-sm text-muted-foreground"
        >
          {error
            ? "This collection is temporarily unavailable."
            : "No pieces available yet."}
        </p>
      ) : variant === "rail" ? (
        <Carousel
          opts={{ align: "start", direction }}
          aria-label={`${title} products`}
        >
          <div className="mb-5 flex items-center justify-between gap-4">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
              Swipe to discover · {products.length} pieces
            </p>
            <div className="flex gap-2">
              <CarouselPrevious className="static translate-y-0 rounded-none" />
              <CarouselNext className="static translate-y-0 rounded-none" />
            </div>
          </div>
          <CarouselContent>
            {products.map((product) => (
              <CarouselItem
                key={product.id}
                className="basis-[72%] min-[420px]:basis-[46%] md:basis-1/3 lg:basis-1/4"
              >
                <ProductCard {...product} />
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
              key={product.id}
              {...product}
              layout={variant === "compact" ? "compact" : "default"}
            />
          ))}
        </div>
      )}
    </section>
  );
}
