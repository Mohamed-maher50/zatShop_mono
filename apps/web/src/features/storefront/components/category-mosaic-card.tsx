import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

import type { homeCategories } from "../data/home-products";

interface CategoryMosaicCardProps {
  category: (typeof homeCategories)[number];
  index: number;
  locale: string;
}

export function CategoryMosaicCard({
  category,
  index,
  locale,
}: CategoryMosaicCardProps) {
  return (
    <Link
      href={`/${locale}${category.href}`}
      className={cn(
        "group relative block min-h-64 overflow-hidden bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring",
        index === 0 && "md:row-span-2",
      )}
    >
      <Image
        src={category.image}
        alt={category.description}
        fill
        sizes={
          index === 0
            ? "(max-width: 768px) 100vw, 700px"
            : "(max-width: 768px) 100vw, 600px"
        }
        className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
      />
      <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 bg-background/95 p-5 sm:inset-x-5 sm:bottom-5">
        <div>
          <p className="mb-2 text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            Collection / 0{index + 1}
          </p>
          <h3 className="text-2xl font-medium tracking-tight">
            {category.name}
          </h3>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {category.description}
          </p>
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center border">
          <ArrowUpRight className="size-4" />
        </span>
      </div>
    </Link>
  );
}
