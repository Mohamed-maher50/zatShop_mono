import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

import { Link } from "@/lib/navigation";
import type { homeCategories } from "../data/home-products";

interface CategoryMosaicCardProps {
  category: (typeof homeCategories)[number];
  index: number;
  name: string;
  description: string;
}

export function CategoryMosaicCard({
  category,
  index,
  name,
  description,
}: CategoryMosaicCardProps) {
  return (
    <Link
      href={category.href}
      className="group relative block h-[340px] overflow-hidden bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 md:h-[420px] lg:h-[480px]"
    >
      <Image
        src={category.image}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 33vw"
        className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
      <span
        dir="ltr"
        className="absolute start-6 top-6 text-[10px] tracking-[0.18em] text-white/90"
      >
        0{index + 1} / 03
      </span>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white sm:p-8">
        <div>
          <h3 className="text-3xl font-medium tracking-tight lg:text-4xl">
            {name}
          </h3>
          <p className="mt-2 text-xs leading-5 text-white/85">{description}</p>
        </div>
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/60 transition-colors duration-300 group-hover:bg-white group-hover:text-black motion-reduce:transition-none"
        >
          <ArrowUpRight className="size-4" />
        </span>
      </div>
    </Link>
  );
}
