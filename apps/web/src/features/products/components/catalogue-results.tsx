import { ArrowLeft, ArrowRight, Search, SlidersHorizontal } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import type { CatalogueResult } from "../types/catalogue.types";
import { ProductCard } from "./product-card";
import { CatalogueCategoryFilters } from "./catalogue-category-filters";

interface CatalogueResultsProps {
  result: CatalogueResult;
  basePath: string;
}

export function CatalogueResults({ result, basePath }: CatalogueResultsProps) {
  const { filters, scope, total, page, totalPages, pageSize, products } =
    result;
  function pageUrl(nextPage: number) {
    const query = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (
        value &&
        !(key === "category" && scope.category) &&
        !(key === "subcategory" && scope.subcategory)
      )
        query.set(key, value);
    });
    if (nextPage > 1) query.set("page", String(nextPage));
    return `${basePath}?${query.toString()}`;
  }
  return (
    <section
      id="products"
      aria-label="Product catalogue"
      className="scroll-mt-40 pb-16"
    >
      <div key={`${basePath}/${JSON.stringify(filters)}`}>
        <Form action={basePath} className="mb-9 space-y-5 border-y py-6">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <label htmlFor="catalogue-query" className="sr-only">
                Search products
              </label>
              <Search className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="catalogue-query"
                name="q"
                type="search"
                defaultValue={filters.q}
                placeholder="Search mugs, vases, gifts…"
                maxLength={160}
                className="h-12 rounded-none border-border ps-11 shadow-none"
              />
            </div>
            <Button type="submit" className="h-12 rounded-none px-8 text-xs">
              Search products <ArrowRight className="size-4" />
            </Button>
          </div>
          <details open className="group">
            <summary className="flex w-fit cursor-pointer list-none items-center gap-2 text-xs font-medium">
              <SlidersHorizontal className="size-3.5" />
              Filters & sorting
            </summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <CatalogueCategoryFilters
                key={`${filters.category}/${filters.subcategory}`}
                result={{
                  filters,
                  scope,
                  categories: result.categories,
                  subcategories: result.subcategories,
                }}
              />
              <label className="space-y-2 text-[10px] uppercase tracking-widest text-muted-foreground">
                Min price (EGP)
                <Input
                  name="min"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  defaultValue={filters.min}
                  placeholder="0"
                  className="mt-2 h-8 rounded-none border-border text-xs shadow-none"
                />
              </label>
              <label className="space-y-2 text-[10px] uppercase tracking-widest text-muted-foreground">
                Max price (EGP)
                <Input
                  name="max"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  defaultValue={filters.max}
                  placeholder="Any price"
                  className="mt-2 h-8 rounded-none border-border text-xs shadow-none"
                />
              </label>
              <label className="space-y-2 text-[10px] uppercase tracking-widest text-muted-foreground">
                Sort by
                <NativeSelect
                  name="sort"
                  defaultValue={filters.sort}
                  className="mt-2 w-full"
                >
                  <NativeSelectOption value="featured">
                    Featured
                  </NativeSelectOption>
                  <NativeSelectOption value="price-low">
                    Price: low to high
                  </NativeSelectOption>
                  <NativeSelectOption value="price-high">
                    Price: high to low
                  </NativeSelectOption>
                  <NativeSelectOption value="rating">
                    Top rated
                  </NativeSelectOption>
                  <NativeSelectOption value="name">
                    Name: A–Z
                  </NativeSelectOption>
                </NativeSelect>
              </label>
            </div>
            <div className="mt-5 flex gap-4">
              <Button
                type="submit"
                size="sm"
                variant="secondary"
                className="rounded-none text-xs"
              >
                Apply filters
              </Button>
              <Button variant="link" asChild className="h-8 px-0 text-xs">
                <Link href={basePath}>Clear filters</Link>
              </Button>
            </div>
          </details>
        </Form>
      </div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground" role="status">
          {total === 0
            ? "No products found"
            : `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} of ${total} products`}
        </p>
        <p className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
          Thoughtfully chosen. Every piece.
        </p>
      </div>
      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      ) : (
        <div className="flex min-h-72 flex-col items-center justify-center border bg-muted/40 px-6 py-12 text-center">
          <Search
            className="mb-5 size-8 text-muted-foreground"
            strokeWidth={1}
          />
          <h2 className="text-2xl font-medium tracking-tight">
            Nothing here just yet.
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
            Try another word, choose a different category, or widen your price
            range.
          </p>
          <Button asChild variant="outline" className="mt-6 rounded-none">
            <Link href={basePath}>Reset your search</Link>
          </Button>
        </div>
      )}
      {totalPages > 1 && (
        <nav
          aria-label="Product pagination"
          className="mt-12 flex flex-wrap items-center justify-center gap-2"
        >
          {page > 1 && (
            <Button
              variant="outline"
              size="sm"
              asChild
              className="rounded-none"
            >
              <Link href={pageUrl(page - 1)} aria-label="Previous page">
                <ArrowLeft className="size-3" />
                <span className="hidden sm:inline">Previous</span>
              </Link>
            </Button>
          )}
          {Array.from({ length: totalPages }, (_, index) => index + 1).map(
            (number) => (
              <Button
                key={number}
                variant={number === page ? "default" : "outline"}
                size="icon-sm"
                asChild
                className="rounded-none"
              >
                <Link
                  href={pageUrl(number)}
                  aria-label={`Page ${number}`}
                  aria-current={number === page ? "page" : undefined}
                >
                  {number}
                </Link>
              </Button>
            ),
          )}
          {page < totalPages && (
            <Button
              variant="outline"
              size="sm"
              asChild
              className="rounded-none"
            >
              <Link href={pageUrl(page + 1)} aria-label="Next page">
                <span className="hidden sm:inline">Next</span>
                <ArrowRight className="size-3" />
              </Link>
            </Button>
          )}
        </nav>
      )}
    </section>
  );
}
