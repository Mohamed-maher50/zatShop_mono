import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CatalogueResults } from "@/features/products";
import { cn } from "@/lib/utils";
import type { CategoryCatalogue } from "../types/category.types";

export function CategoryView({
  locale,
  catalogue,
}: {
  locale: string;
  catalogue: CategoryCatalogue;
}) {
  const { category, subcategory, listing } = catalogue;
  const categoryPath = `/${locale}/categories/${category.slug}`;
  const basePath = subcategory
    ? `${categoryPath}/${subcategory.slug}`
    : categoryPath;
  return (
    <main
      id="main"
      className="mx-auto max-w-[1360px] px-5 pb-8 sm:px-8 lg:px-12"
    >
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-x-3 gap-y-2 py-6 text-xs text-muted-foreground"
      >
        <Link href={`/${locale}`} className="hover:underline">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={`/${locale}/categories`} className="hover:underline">
          Categories
        </Link>
        <span aria-hidden="true">/</span>
        {subcategory ? (
          <>
            <Link href={categoryPath} className="hover:underline">
              {category.name}
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{subcategory.name}</span>
          </>
        ) : (
          <span aria-current="page">{category.name}</span>
        )}
      </nav>
      <section className="mb-10 grid overflow-hidden bg-muted md:min-h-80 md:grid-cols-2">
        <div className="flex flex-col justify-center px-7 py-10 sm:px-12">
          <p className="mb-4 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            {subcategory
              ? `The ${category.name.toLowerCase()} collection`
              : "A considered collection"}
          </p>
          <h1 className="text-4xl font-medium tracking-[-0.05em] sm:text-5xl">
            {subcategory?.name ?? category.name}
          </h1>
          <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
            {subcategory?.description ?? category.detail}
          </p>
          <Button
            variant="link"
            asChild
            className="mt-6 h-auto w-fit gap-3 px-0 text-xs"
          >
            <a href="#products">
              Browse {subcategory?.name.toLowerCase() ?? "the collection"}{" "}
              <ArrowUpRight className="size-4" />
            </a>
          </Button>
        </div>
        <div className="relative min-h-64">
          <Image
            src={category.image}
            alt={category.detail}
            fill
            sizes="(max-width: 768px) 100vw, 650px"
            className="object-cover"
          />
        </div>
      </section>
      <section aria-labelledby="subcategories-title" className="mb-10">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2
            id="subcategories-title"
            className="text-xl font-medium tracking-tight"
          >
            {subcategory ? "Explore this collection" : "Shop by subcategory"}
          </h2>
          <Link
            href={`/${locale}/categories`}
            className="text-[10px] underline underline-offset-4"
          >
            All categories
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {category.subcategories.map((item) => (
            <Link
              key={item.slug}
              href={`${categoryPath}/${item.slug}`}
              aria-current={
                item.slug === subcategory?.slug ? "page" : undefined
              }
              className={cn(
                "group flex items-center gap-3 border p-3 transition-colors hover:bg-muted",
                item.slug === subcategory?.slug && "border-primary bg-muted",
              )}
            >
              <div className="relative size-14 shrink-0 overflow-hidden bg-product-bg">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="56px"
                  className={
                    item.image.includes("/products/")
                      ? "object-contain p-2"
                      : "object-cover"
                  }
                />
              </div>
              <div>
                <h3 className="text-xs font-medium">{item.name}</h3>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {item.productCount} products
                </p>
              </div>
            </Link>
          ))}
        </div>
        {subcategory && (
          <Link
            href={categoryPath}
            className="mt-4 inline-block text-xs underline underline-offset-4"
          >
            View all {category.name.toLowerCase()}
          </Link>
        )}
      </section>
      <CatalogueResults result={listing} basePath={basePath} />
    </main>
  );
}
