"use client";

import { SlidersHorizontal } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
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
  const t = useTranslations("catalogue");
  const { filters, scope } = result;
  const activeFilterCount = [
    !scope.category && filters.category,
    !scope.subcategory && filters.subcategory,
    filters.min,
    filters.max,
    filters.sort !== "featured",
  ].filter(Boolean).length;
  const clearFiltersPath = filters.q
    ? `${basePath}?q=${encodeURIComponent(filters.q)}`
    : basePath;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant={activeFilterCount > 0 ? "default" : "outline"}
          className="h-12 shrink-0 rounded-none px-5 text-xs shadow-none"
        >
          <SlidersHorizontal className="size-4" />
          {t("filters")}
          {activeFilterCount > 0 && (
            <Badge className="min-w-5 rounded-full px-1.5 text-[9px]">
              {activeFilterCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-full gap-0 overflow-y-auto border-s border-zinc-300 bg-zinc-100 text-foreground shadow-2xl [&>[data-slot=sheet-close]]:text-foreground sm:max-w-md"
      >
        <SheetHeader className="border-b border-zinc-300 bg-white px-6 py-7 pe-12 text-start">
          <SheetTitle className="text-xl font-medium tracking-tight text-zinc-950">
            {t("filterProducts")}
          </SheetTitle>
          <SheetDescription className="leading-6 text-zinc-600">
            {t("filterDescription")}
          </SheetDescription>
        </SheetHeader>

        <Form action={basePath} className="flex min-h-0 flex-1 flex-col">
          {filters.q && <input type="hidden" name="q" value={filters.q} />}

          <div className="flex-1 space-y-4 px-5 py-5 sm:px-6 sm:py-6">
            {(!scope.category || !scope.subcategory) && (
              <fieldset className="space-y-5 border border-zinc-300 bg-white p-5 shadow-sm">
                <legend className="bg-white px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-700">
                  {t("collection")}
                </legend>
                <CatalogueCategoryFilters
                  key={`${filters.category}/${filters.subcategory}`}
                  result={result}
                />
              </fieldset>
            )}

            <div className="border border-zinc-300 bg-white p-5 shadow-sm">
              <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-700">
                {t("priceRange")}
              </p>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-2 text-xs font-semibold text-zinc-800">
                  {t("minimum")}
                  <Input
                    name="min"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    defaultValue={filters.min}
                    placeholder="0"
                    className="mt-2 h-11 rounded-none border-zinc-400 bg-zinc-50 text-zinc-950 shadow-none placeholder:text-zinc-500 focus-visible:border-zinc-950 focus-visible:ring-zinc-950/20"
                  />
                </label>
                <label className="space-y-2 text-xs font-semibold text-zinc-800">
                  {t("maximum")}
                  <Input
                    name="max"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    defaultValue={filters.max}
                    placeholder={t("any")}
                    className="mt-2 h-11 rounded-none border-zinc-400 bg-zinc-50 text-zinc-950 shadow-none placeholder:text-zinc-500 focus-visible:border-zinc-950 focus-visible:ring-zinc-950/20"
                  />
                </label>
              </div>
            </div>

            <label className="block space-y-3 border border-zinc-300 bg-white p-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-700 shadow-sm">
              {t("sortBy")}
              <NativeSelect
                name="sort"
                defaultValue={filters.sort}
                className="mt-3 h-11 w-full text-xs normal-case tracking-normal text-zinc-950 [&_select]:h-11 [&_select]:border-zinc-400 [&_select]:bg-zinc-50 [&_select]:text-zinc-950 [&_select]:focus-visible:border-zinc-950"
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
                <NativeSelectOption value="name">{t("nameAscending")}</NativeSelectOption>
              </NativeSelect>
            </label>
          </div>

          <SheetFooter className="sticky bottom-0 grid grid-cols-2 border-t border-zinc-300 bg-white px-5 py-5 shadow-[0_-8px_24px_rgb(0_0_0/0.08)] sm:px-6">
            <Button
              asChild
              variant="outline"
              className="rounded-none border-zinc-500 bg-white text-zinc-900 hover:bg-zinc-100"
            >
              <Link href={clearFiltersPath}>{t("clearFilters")}</Link>
            </Button>
            <Button type="submit" className="rounded-none">
              {t("showProducts")}
            </Button>
          </SheetFooter>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
