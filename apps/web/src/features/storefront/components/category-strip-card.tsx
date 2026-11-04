import Image from "next/image";
import Link from "next/link";

import type { homeCategories } from "../data/home-products";

interface CategoryStripCardProps {
  category: (typeof homeCategories)[number];
  locale: string;
  name: string;
}

export function CategoryStripCard({
  category,
  locale,
  name,
}: CategoryStripCardProps) {
  return (
    <Link
      href={`/${locale}${category.href}`}
      className="group w-24 text-center sm:w-32"
    >
      <div className="relative aspect-square overflow-hidden rounded-full bg-secondary">
        <Image
          src={category.image}
          alt=""
          fill
          sizes="128px"
          className="object-cover transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none"
        />
      </div>
      <h3 className="mt-4 text-xs font-medium">{name}</h3>
    </Link>
  );
}
