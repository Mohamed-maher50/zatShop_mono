import { Shapes } from "lucide-react";
import Image from "next/image";

import { Category } from "@/features/categories/types/category.types";
import { Link } from "@/lib/navigation";

interface CategoryStripCardProps {
  category: Category;
  name: string;
}

export function CategoryStripCard({ category, name }: CategoryStripCardProps) {
  return (
    <Link
      href={
        category.slug
          ? `/search?category=${encodeURIComponent(category.slug)}`
          : "/search"
      }
      className="group flex min-h-24 flex-col items-center justify-center px-2 py-2 text-center outline-offset-2 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary active:opacity-70 motion-reduce:transition-none"
    >
      {category.image ? (
        <Image
          src={`${process.env.BASE_URL}/${category.image}`}
          alt=""
          width={32}
          height={32}
          unoptimized
          loading="eager"
          className="size-8 object-contain transition-transform duration-200 group-hover:-translate-y-1 motion-reduce:transition-none"
        />
      ) : (
        <Shapes
          aria-hidden="true"
          className="size-8 text-muted-foreground"
          strokeWidth={1.25}
        />
      )}
      <h3 className="mt-3 text-xs font-medium leading-snug text-foreground">
        {name}
      </h3>
    </Link>
  );
}
