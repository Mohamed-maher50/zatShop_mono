import {
  Eyebrow,
  PageBreadcrumb,
  PageContainer,
  PageDescription,
  PageTitle,
  SectionTitle,
} from "@/components";
import { Button } from "@/components/ui/button";
import { CatalogueResults } from "@/features/products";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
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
    <PageContainer className="pb-8">
      <PageBreadcrumb
        label="Breadcrumb"
        items={[
          { label: "Home", href: `/${locale}` },
          { label: "Categories", href: `/${locale}/categories` },
          ...(subcategory
            ? [
                { label: category.name, href: categoryPath },
                { label: subcategory.name },
              ]
            : [{ label: category.name }]),
        ]}
      />
      <section className="mb-10 grid overflow-hidden bg-muted md:min-h-80 md:grid-cols-2">
        <div className="flex flex-col justify-center px-7 py-10 sm:px-12">
          <Eyebrow>
            {subcategory
              ? `The ${category.name.toLowerCase()} collection`
              : "A considered collection"}
          </Eyebrow>
          <PageTitle>{subcategory?.name ?? category.name}</PageTitle>
          <PageDescription className="max-w-sm">
            {subcategory?.description ?? category.detail}
          </PageDescription>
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
          <SectionTitle id="subcategories-title" variant="compact">
            {subcategory ? "Explore this collection" : "Shop by subcategory"}
          </SectionTitle>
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
    </PageContainer>
  );
}
