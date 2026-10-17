import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { CategorySummary } from "../types/category.types";

export function CategoriesView({
  locale,
  categories,
}: {
  locale: string;
  categories: CategorySummary[];
}) {
  return (
    <main
      id="main"
      className="mx-auto max-w-[1360px] px-5 pb-20 sm:px-8 lg:px-12"
    >
      <nav
        aria-label="Breadcrumb"
        className="py-6 text-xs text-muted-foreground"
      >
        <Link href={`/${locale}`} className="hover:underline">
          Home
        </Link>
        <span aria-hidden="true" className="mx-3">
          /
        </span>
        <span aria-current="page">Categories</span>
      </nav>
      <div className="flex flex-wrap items-end justify-between gap-5 pb-10 pt-5 sm:pb-14">
        <div>
          <p className="mb-4 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Find your kind of good
          </p>
          <h1 className="text-4xl font-medium tracking-[-0.05em] sm:text-5xl">
            A world of good things.
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-muted-foreground">
            Discover the collections, explore the details, and find the pieces
            that feel like you.
          </p>
        </div>
        <Badge
          variant="outline"
          className="rounded-none px-3 py-2 text-[10px] font-normal"
        >
          {categories.length} collections ·{" "}
          {categories.reduce((sum, category) => sum + category.productCount, 0)}{" "}
          products
        </Badge>
      </div>
      <div className="grid gap-x-6 gap-y-12 md:grid-cols-2">
        {categories.map((category, index) => (
          <Card
            key={category.slug}
            className="gap-0 overflow-hidden rounded-none border-0 bg-transparent py-0 shadow-none"
          >
            <Link
              href={`/${locale}/categories/${category.slug}`}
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
                  href={`/${locale}/categories/${category.slug}/${subcategory.slug}`}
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
        ))}
      </div>
    </main>
  );
}
