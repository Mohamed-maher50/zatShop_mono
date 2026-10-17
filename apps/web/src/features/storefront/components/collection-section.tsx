import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/features/products";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import type { homeProducts } from "../data/home-products";

interface CollectionSectionProps {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  products: typeof homeProducts;
  variant?: "grid" | "rail" | "compact";
  direction?: "ltr" | "rtl";
}

export function CollectionSection({
  id,
  eyebrow,
  title,
  description,
  products,
  variant = "grid",
  direction = "ltr",
}: CollectionSectionProps) {
  return (
    <section id={id} className="scroll-mt-28 py-12 sm:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5 sm:mb-10">
        <div>
          <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
            {eyebrow}
          </p>
          <h2 className="text-3xl font-medium tracking-[-0.045em] sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>
        <Button variant="link" asChild className="h-auto gap-2 px-0 text-xs">
          <a href="#categories">
            Explore collections <ArrowUpRight className="size-4" />
          </a>
        </Button>
      </div>
      {variant === "rail" ? (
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
