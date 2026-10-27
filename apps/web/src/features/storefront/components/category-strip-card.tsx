import Image from "next/image";
import Link from "next/link";

import type { homeCategories } from "../data/home-products";

interface CategoryStripCardProps {
  category: (typeof homeCategories)[number];
  locale: string;
}

export function CategoryStripCard({
  category,
  locale,
}: CategoryStripCardProps) {
  return (
    <Link
      href={`/${locale}${category.href}`}
      className="group w-24 text-center sm:w-32"
    >
      <div className="relative aspect-square overflow-hidden rounded-full bg-secondary">
        <Image
          src={category.image}
          alt={category.description}
          fill
          sizes="128px"
          className="object-cover transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none"
        />
      </div>
      <h3 className="mt-4 text-xs font-medium">{category.name}</h3>
      <p className="mt-1 text-[9px] uppercase tracking-widest text-muted-foreground">
        Explore <span aria-hidden="true">↗</span>
      </p>
    </Link>
  );
}
