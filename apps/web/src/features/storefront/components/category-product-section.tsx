import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/features/products";
import type { homeCategorySections, homeProducts } from "../data/home-products";
import { categoryScenes } from "../data/home-products";

interface CategoryProductSectionProps {
  section: (typeof homeCategorySections)[number];
  products: typeof homeProducts;
  index: number;
}

export function CategoryProductSection({
  section,
  products,
  index,
}: CategoryProductSectionProps) {
  return (
    <section
      id={section.id}
      aria-labelledby={`${section.id}-title`}
      className="scroll-mt-36 border-t py-12 sm:py-16"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            {section.eyebrow} / 0{index + 1}
          </p>
          <h2
            id={`${section.id}-title`}
            className="text-3xl font-medium tracking-[-0.045em] sm:text-4xl"
          >
            {section.title}, with a story.
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          {products.length} considered pieces
        </p>
      </div>
      <div className="grid items-start gap-7 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="overflow-hidden bg-primary text-primary-foreground lg:sticky lg:top-32">
          <div className="relative aspect-[1.15/1]">
            <Image
              src={categoryScenes.antique}
              alt="Collected vintage-inspired objects: mantel clock, candlesticks, frames, books and decorative bowls"
              fill
              sizes="(max-width: 1024px) 100vw, 550px"
              className="object-cover"
            />
          </div>
          <div className="px-7 py-9 sm:px-9">
            <p className="mb-4 text-[9px] uppercase tracking-[0.2em] text-primary-foreground/60">
              The collector’s corner
            </p>
            <h3 className="max-w-72 text-3xl font-medium leading-tight tracking-tight">
              {section.subtitle}
            </h3>
            <p className="mt-4 max-w-sm text-xs leading-6 text-primary-foreground/65">
              {section.description}
            </p>
            <Button
              asChild
              variant="link"
              className="mt-6 h-auto gap-2 px-0 text-xs text-primary-foreground"
            >
              <a href="#categories">
                Discover another collection <ArrowUpRight className="size-4" />
              </a>
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6">
          {products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </div>
    </section>
  );
}
