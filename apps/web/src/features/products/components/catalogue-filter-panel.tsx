"use client";

import { SlidersHorizontal, Sparkles } from "lucide-react";
import Form from "next/form";
import { getPathname, Link } from "@/lib/navigation";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";

import type { CatalogueResult } from "../types/catalogue.types";
import { CatalogueCategoryFilters } from "./catalogue-category-filters";

interface CatalogueFilterPanelProps {
  basePath: string;
  result: Pick<
    CatalogueResult,
    "categories" | "filters" | "scope" | "subcategories"
  >;
}

export function CatalogueFilterPanel({
  basePath,
  result,
}: CatalogueFilterPanelProps) {
  const locale = useLocale();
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
    ? basePath + "?q=" + encodeURIComponent(filters.q)
    : basePath;

  return (
    <aside
      aria-label={t("filterProducts")}
      className="self-start overflow-hidden rounded-2xl border border-[#e7bea2] bg-[#fff7ed] shadow-[0_12px_36px_rgba(93,46,30,0.12)] dark:border-zinc-700 dark:bg-zinc-900"
    >
      <div className="relative overflow-hidden bg-[#a3432b] px-5 py-6 text-white dark:bg-orange-800">
        <div className="pointer-events-none absolute -end-7 -top-8 size-28 rounded-full border-[18px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-12 end-12 size-24 rounded-full bg-[#f8bd72]/20" />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <span className="mb-3 flex size-10 items-center justify-center rounded-xl bg-white/20">
              <SlidersHorizontal className="size-5" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-bold tracking-tight">
              {t("filterProducts")}
            </h2>
          </div>
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[#78351f]">
              {activeFilterCount}
            </span>
          )}
        </div>
        <p className="relative mt-2 text-xs leading-5 text-white/85">
          {t("filterDescription")}
        </p>
      </div>

      <Form action={getPathname({ href: basePath, locale })} className="space-y-5 p-4 sm:p-5">
        {filters.q && <input type="hidden" name="q" value={filters.q} />}

        {(!scope.category || !scope.subcategory) && (
          <div className="rounded-xl border border-[#edc9ae] bg-white/80 p-4 dark:border-zinc-700 dark:bg-zinc-800/60">
            <CatalogueCategoryFilters
              key={filters.category + "/" + filters.subcategory}
              result={result}
            />
          </div>
        )}

        <div className="rounded-xl border border-[#edc9ae] bg-white/80 p-4 dark:border-zinc-700 dark:bg-zinc-800/60">
          <h3 className="mb-4 text-sm font-bold text-zinc-950 dark:text-zinc-50">
            {t("priceRange")}
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200">
              {t("minimum")}
              <Input
                name="min"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                defaultValue={filters.min}
                placeholder="0"
                className="mt-2 h-11 rounded-lg border-[#d8ad8d] bg-white text-zinc-950 shadow-none dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-50"
              />
            </label>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200">
              {t("maximum")}
              <Input
                name="max"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                defaultValue={filters.max}
                placeholder={t("any")}
                className="mt-2 h-11 rounded-lg border-[#d8ad8d] bg-white text-zinc-950 shadow-none dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-50"
              />
            </label>
          </div>
        </div>

        <label className="block rounded-xl border border-[#edc9ae] bg-white/80 p-4 text-sm font-bold text-zinc-950 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-50">
          {t("sortBy")}
          <NativeSelect
            name="sort"
            defaultValue={filters.sort}
            className="mt-3 w-full text-xs font-normal [&_select]:h-11 [&_select]:rounded-lg [&_select]:border-[#d8ad8d] [&_select]:bg-white [&_select]:text-zinc-950 dark:[&_select]:border-zinc-600 dark:[&_select]:bg-zinc-900 dark:[&_select]:text-zinc-50"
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
        </label>

        <div className="grid gap-2 border-t border-[#e7bea2] pt-5 dark:border-zinc-700">
          <Button
            type="submit"
            className="h-12 rounded-xl bg-[#a3432b] text-sm font-bold text-white shadow-[0_5px_0_#78351f] hover:bg-[#82331f] dark:bg-orange-700 dark:hover:bg-orange-600"
          >
            <Sparkles className="size-4" aria-hidden="true" />
            {t("showProducts")}
          </Button>
          <Button
            asChild
            variant="ghost"
            className="h-10 rounded-xl text-xs font-semibold"
          >
            <Link href={clearFiltersPath}>{t("clearFilters")}</Link>
          </Button>
        </div>
      </Form>
    </aside>
  );
}
