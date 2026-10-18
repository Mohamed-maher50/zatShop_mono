import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type { CatalogueResult } from "../types/catalogue.types";
import { CatalogueFilterSheet } from "./catalogue-filter-sheet";
import { ProductCard } from "./product-card";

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

  const preservedSearchFilters = [
    !scope.category && filters.category
      ? ["category", filters.category]
      : undefined,
    !scope.subcategory && filters.subcategory
      ? ["subcategory", filters.subcategory]
      : undefined,
    filters.sort !== "featured" ? ["sort", filters.sort] : undefined,
    filters.min ? ["min", filters.min] : undefined,
    filters.max ? ["max", filters.max] : undefined,
  ].filter((entry): entry is [string, string] => Boolean(entry));

  return (
    <section
      id="products"
      aria-label="Product catalogue"
      className="scroll-mt-40 pb-16"
    >
      <div key={`${basePath}/${JSON.stringify(filters)}`}>
        <div className="mb-9 border-y py-6">
          <div className="flex gap-3">
            <Form action={basePath} className="flex min-w-0 flex-1 gap-3">
              {preservedSearchFilters.map(([name, value]) => (
                <input key={name} type="hidden" name={name} value={value} />
              ))}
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
                <span className="hidden sm:inline">Search products</span>
                <ArrowRight className="size-4" />
              </Button>
            </Form>
            <CatalogueFilterSheet
              basePath={basePath}
              result={{
                categories: result.categories,
                filters,
                scope,
                subcategories: result.subcategories,
              }}
            />
          </div>
        </div>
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
