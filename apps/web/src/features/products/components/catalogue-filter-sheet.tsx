"use client";

import { SlidersHorizontal } from "lucide-react";
import Form from "next/form";
import { getPathname, Link } from "@/lib/navigation";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import type { CatalogueResult } from "../types/catalogue.types";
import { CatalogueCategoryFilters } from "./catalogue-category-filters";

interface CatalogueFilterSheetProps {
  basePath: string;
  result: Pick<
    CatalogueResult,
    "categories" | "filters" | "scope" | "subcategories"
  >;
}

export function CatalogueFilterSheet({
  basePath,
  result,
}: CatalogueFilterSheetProps) {
  const locale = useLocale();
  const t = useTranslations("catalogue");
  const { filters, scope } = result;
  const activeFilterCount = [
    (!scope.category && filters.category) ||
      (!scope.subcategory && filters.subcategory),
    filters.min,
    filters.max,
    filters.sort !== "featured",
  ].filter(Boolean).length;
  const clearFiltersPath = filters.q
    ? basePath + "?q=" + encodeURIComponent(filters.q)
    : basePath;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="h-12 shrink-0 rounded-none border-border bg-background px-4 text-xs shadow-none hover:bg-muted"
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          {t("filters")}
          {activeFilterCount > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-full gap-0 border-border bg-background p-0 text-foreground shadow-xl sm:max-w-[440px] [&>[data-slot=sheet-close]]:right-5 [&>[data-slot=sheet-close]]:top-6"
      >
        <SheetHeader className="border-b border-border px-6 py-6 pr-14 text-start">
          <SheetTitle className="text-xl font-semibold tracking-tight">
            {t("filterProducts")}
          </SheetTitle>
          <SheetDescription className="max-w-xs text-xs leading-5">
            {t("filterDescription")}
          </SheetDescription>
        </SheetHeader>

        <Form action={getPathname({ href: basePath, locale })} className="flex min-h-0 flex-1 flex-col">
          {filters.q && <input type="hidden" name="q" value={filters.q} />}

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6">
            {!scope.subcategory && (
              <section className="border-b border-border py-6">
                <h3 className="mb-4 text-sm font-semibold">
                  {t("categories")}
                </h3>
                <CatalogueCategoryFilters result={result} />
              </section>
            )}

            <section className="border-b border-border py-6">
              <h3 className="mb-4 text-sm font-semibold">{t("priceRange")}</h3>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-medium text-muted-foreground">
                  {t("minimum")}
                  <Input
                    name="min"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    defaultValue={filters.min}
                    placeholder="0"
                    className="mt-2 h-11 rounded-none border-border bg-background text-sm text-foreground shadow-none"
                  />
                </label>
                <label className="block text-xs font-medium text-muted-foreground">
                  {t("maximum")}
                  <Input
                    name="max"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    defaultValue={filters.max}
                    placeholder={t("any")}
                    className="mt-2 h-11 rounded-none border-border bg-background text-sm text-foreground shadow-none"
                  />
                </label>
              </div>
            </section>

            <section className="py-6">
              <label
                htmlFor="catalogue-filter-sort"
                className="mb-4 block text-sm font-semibold"
              >
                {t("sortBy")}
              </label>
              <NativeSelect
                id="catalogue-filter-sort"
                name="sort"
                defaultValue={filters.sort}
                className="w-full text-sm [&_select]:h-11 [&_select]:rounded-none [&_select]:border-border [&_select]:bg-background [&_select]:text-foreground"
              >
                <NativeSelectOption value="featured">
                  {t("featured")}
                </NativeSelectOption>
                <NativeSelectOption value="price-low">
                  {t("priceLowToHigh")}
                </NativeSelectOption>
                <NativeSelectOption value="price-high">
                  {t("priceHighToLow")}
                </NativeSelectOption>
                <NativeSelectOption value="rating">
                  {t("topRated")}
                </NativeSelectOption>
                <NativeSelectOption value="name">
                  {t("nameAscending")}
                </NativeSelectOption>
              </NativeSelect>
            </section>
          </div>

          <SheetFooter className="grid shrink-0 grid-cols-2 gap-3 border-t border-border bg-background px-6 py-4">
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-none text-xs shadow-none"
            >
              <Link href={clearFiltersPath}>{t("clearFilters")}</Link>
            </Button>
            <Button type="submit" className="h-11 rounded-none text-xs">
              {t("showProducts")}
            </Button>
          </SheetFooter>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
