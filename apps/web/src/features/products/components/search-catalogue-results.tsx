"use client";

import { ArrowLeft, ArrowRight, Search, SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSearchCatalogueForm } from "../hooks/use-search-catalogue-form";
import type { SearchCatalogueResult } from "../types/search-catalogue.types";
import { ProductCard } from "./product-card";

export function SearchCatalogueResults({
  result,
}: {
  result: SearchCatalogueResult;
}) {
  const t = useTranslations("catalogue");
  const {
    searchForm,
    filterForm,
    category,
    filtersOpen,
    setFiltersOpen,
    onSearch,
    onFilters,
    clearFilters,
    setPage,
    resetAll,
  } = useSearchCatalogueForm(result.filters);
  const subcategories = result.subcategories.filter(
    (item) => item.category === category,
  );
  const activeFilterCount = [
    result.filters.category,
    result.filters.subcategory,
    result.filters.min,
    result.filters.max,
    result.filters.sort !== "featured",
  ].filter(Boolean).length;

  return (
    <section
      id="products"
      aria-label={t("catalogueLabel")}
      className="scroll-mt-40 pb-16"
    >
      <div className="mb-9 border-y py-6">
        <div className="flex gap-3">
          <Form {...searchForm}>
            <form onSubmit={onSearch} className="flex min-w-0 flex-1 gap-3">
              <FormField
                control={searchForm.control}
                name="q"
                render={({ field }) => (
                  <FormItem className="relative flex-1">
                    <FormLabel className="sr-only">
                      {t("searchProducts")}
                    </FormLabel>
                    <Search className="pointer-events-none absolute start-4 top-4 size-4 text-muted-foreground" />
                    <FormControl>
                      <Input
                        {...field}
                        type="search"
                        maxLength={160}
                        placeholder={t("searchPlaceholder")}
                        className="h-12 rounded-none ps-11"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="h-12 rounded-none px-8 text-xs">
                <span className="hidden sm:inline">{t("searchProducts")}</span>
                <ArrowRight className="size-4" />
              </Button>
            </form>
          </Form>
          <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className="h-12 shrink-0 rounded-none px-4 text-xs"
              >
                <SlidersHorizontal className="size-4" />
                {t("filters")}
                {activeFilterCount > 0 && (
                  <span className="rounded-full bg-primary px-1.5 text-primary-foreground">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-full gap-0 p-0 sm:max-w-[440px]"
            >
              <SheetHeader className="border-b px-6 py-6 text-start">
                <SheetTitle>{t("filterProducts")}</SheetTitle>
                <SheetDescription>{t("filterDescription")}</SheetDescription>
              </SheetHeader>
              <Form {...filterForm}>
                <form
                  onSubmit={onFilters}
                  className="flex min-h-0 flex-1 flex-col"
                >
                  <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-6">
                    <FormField
                      control={filterForm.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("categories")}</FormLabel>
                          <FormControl>
                            <select
                              {...field}
                              onChange={(event) => {
                                field.onChange(event);
                                filterForm.setValue("subcategory", "");
                              }}
                              className="h-11 w-full border bg-background px-3 text-sm"
                            >
                              <option value="">{t("allProducts")}</option>
                              {result.categories.map((item) => (
                                <option key={item.slug} value={item.slug}>
                                  {item.name}
                                </option>
                              ))}
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {category && (
                      <FormField
                        control={filterForm.control}
                        name="subcategory"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("subcategories")}</FormLabel>
                            <FormControl>
                              <select
                                {...field}
                                className="h-11 w-full border bg-background px-3 text-sm"
                              >
                                <option value="">
                                  {t("allCategory", {
                                    category:
                                      result.categories.find(
                                        (item) => item.slug === category,
                                      )?.name ?? "",
                                  })}
                                </option>
                                {subcategories.map((item) => (
                                  <option key={item.slug} value={item.slug}>
                                    {item.name}
                                  </option>
                                ))}
                              </select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                    <div className="grid grid-cols-2 gap-3">
                      {(["min", "max"] as const).map((name) => (
                        <FormField
                          key={name}
                          control={filterForm.control}
                          name={name}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                {t(name === "min" ? "minimum" : "maximum")}
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  type="number"
                                  min="0"
                                  step="any"
                                  inputMode="decimal"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                    <FormField
                      control={filterForm.control}
                      name="sort"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("sortBy")}</FormLabel>
                          <FormControl>
                            <select
                              {...field}
                              className="h-11 w-full border bg-background px-3 text-sm"
                            >
                              <option value="featured">{t("featured")}</option>
                              <option value="price-low">
                                {t("priceLowToHigh")}
                              </option>
                              <option value="price-high">
                                {t("priceHighToLow")}
                              </option>
                              <option value="rating">{t("topRated")}</option>
                              <option value="name">{t("nameAscending")}</option>
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <SheetFooter className="grid grid-cols-2 gap-3 border-t px-6 py-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void clearFilters()}
                    >
                      {t("clearFilters")}
                    </Button>
                    <Button type="submit">{t("showProducts")}</Button>
                  </SheetFooter>
                </form>
              </Form>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <p className="mb-6 text-xs text-muted-foreground" role="status">
        {result.total === 0
          ? t("noProducts")
          : t("results", {
              from: (result.page - 1) * result.pageSize + 1,
              to: Math.min(result.page * result.pageSize, result.total),
              total: result.total,
            })}
      </p>
      {result.products.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
          {result.products.map((product) => (
            <ProductCard
              key={product.id}
              {...product}
              href={`/products/${product.id}`}
            />
          ))}
        </div>
      ) : (
        <div className="flex min-h-72 flex-col items-center justify-center border bg-muted/40 px-6 py-12 text-center">
          <Search
            className="mb-5 size-8 text-muted-foreground"
            strokeWidth={1}
          />
          <h2 className="text-2xl font-medium">{t("emptyTitle")}</h2>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            {t("emptyDescription")}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => void resetAll()}
            className="mt-6 rounded-none"
          >
            {t("resetSearch")}
          </Button>
        </div>
      )}
      {result.totalPages > 1 && (
        <nav
          aria-label={t("paginationLabel")}
          className="mt-12 flex flex-wrap items-center justify-center gap-2"
        >
          {result.page > 1 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void setPage(result.page - 1)}
            >
              <ArrowLeft className="size-3" />
              {t("previous")}
            </Button>
          )}
          {Array.from(
            { length: result.totalPages },
            (_, index) => index + 1,
          ).map((number) => (
            <Button
              key={number}
              type="button"
              size="icon-sm"
              variant={number === result.page ? "default" : "outline"}
              aria-label={t("page", { number })}
              aria-current={number === result.page ? "page" : undefined}
              onClick={() => void setPage(number)}
            >
              {number}
            </Button>
          ))}
          {result.page < result.totalPages && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void setPage(result.page + 1)}
            >
              {t("next")}
              <ArrowRight className="size-3" />
            </Button>
          )}
        </nav>
      )}
    </section>
  );
}
