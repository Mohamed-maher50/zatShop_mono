import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

import { Card } from "@/components/ui/card";

import { Link } from "@/lib/navigation";
import type { CategorySummary } from "../types/category.types";

interface CatalogCategoryCardProps {
  category: CategorySummary;
  index: number;
}

export function CatalogCategoryCard({
  category,
  index,
}: CatalogCategoryCardProps) {
  return (
    <Card className="gap-0 overflow-hidden rounded-none border-0 bg-transparent py-0 shadow-none">
      <Link
        href={`/search?category=${encodeURIComponent(category.slug)}`}
        className="group"
      >
        <div className="relative aspect-[1.6/1] overflow-hidden bg-muted">
          <Image
            src={category.image}
            alt={category.detail}
            fill
            sizes="(max-width: 768px) 100vw, 650px"
            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />
          <span className="absolute start-4 top-4 bg-background/95 px-3 py-2 text-[10px]">
            Collection 0{index + 1}
          </span>
        </div>
        <div className="flex items-start justify-between gap-4 pb-5 pt-6">
          <div>
            <h2 className="text-2xl font-medium tracking-tight">
              {category.name}
            </h2>
            <p className="mt-2 text-xs text-muted-foreground">
              {category.description} · {category.productCount} products
            </p>
          </div>
          <span className="flex size-9 items-center justify-center border">
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </Link>
      <div className="flex flex-wrap gap-2 border-t pt-4">
        {category.subcategories.map((subcategory) => (
          <Link
            href={`/search?category=${encodeURIComponent(category.slug)}&subcategory=${encodeURIComponent(subcategory.slug)}`}
            key={subcategory.slug}
            className="border px-3 py-2 text-[10px] transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            {subcategory.name}{" "}
            <span className="ms-1 opacity-60">
              ({subcategory.productCount})
            </span>
          </Link>
        ))}
      </div>
    </Card>
  );
}
