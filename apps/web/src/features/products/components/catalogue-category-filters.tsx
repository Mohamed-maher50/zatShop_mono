"use client";

import { Check, ChevronRight, Grid2X2 } from "lucide-react";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import type { CatalogueResult } from "../types/catalogue.types";

interface CatalogueCategoryFiltersProps {
  result: Pick<
    CatalogueResult,
    "categories" | "filters" | "scope" | "subcategories"
  >;
}

export function CatalogueCategoryFilters({
  result,
}: CatalogueCategoryFiltersProps) {
  const t = useTranslations("catalogue");
  const { categories, filters, scope, subcategories } = result;
  const [category, setCategory] = useState(filters.category);
  const [subcategory, setSubcategory] = useState(filters.subcategory);
  const selectedCategoryName =
    categories.find((item) => item.slug === category)?.name ?? t("allProducts");

  function selectCategory(nextCategory: string) {
    setCategory(nextCategory);
    setSubcategory("");
  }

  function selectSubcategory(nextSubcategory: string, nextCategory = category) {
    setCategory(nextCategory);
    setSubcategory(nextSubcategory);
  }

  const queryInputs = (
    <>
      {!scope.category && (
        <input type="hidden" name="category" value={category} readOnly />
      )}
      {!scope.subcategory && (
        <input type="hidden" name="subcategory" value={subcategory} readOnly />
      )}
    </>
  );

  function subcategoryButton(
    item: (typeof subcategories)[number],
    showCategory = false,
  ) {
    const isSelected = category === item.category && subcategory === item.slug;

    return (
      <Button
        key={`${item.category}/${item.slug}`}
        type="button"
        variant="outline"
        onClick={() => selectSubcategory(item.slug, item.category)}
        className="h-auto min-h-11 justify-between rounded-none border-zinc-300 bg-white px-3 py-2 text-left text-xs font-medium text-zinc-800 shadow-none hover:border-zinc-950 hover:bg-zinc-950 hover:text-white"
      >
        <span className="min-w-0">
          {showCategory && (
            <span className="mb-0.5 block text-[9px] font-semibold uppercase tracking-widest text-zinc-500">
              {
                categories.find(
                  (categoryItem) => categoryItem.slug === item.category,
                )?.name
              }
            </span>
          )}
          <span className="block truncate">{item.name}</span>
        </span>
        {isSelected ? (
          <Check className="size-4 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronRight
            className="size-4 shrink-0 opacity-50"
            aria-hidden="true"
          />
        )}
      </Button>
    );
  }

  if (scope.category) {
    const scopedSubcategories = subcategories.filter(
      (item) => item.category === scope.category,
    );

    if (scope.subcategory) return null;

    return (
      <>
        {queryInputs}
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-zinc-900">
              {selectedCategoryName}
            </p>
            <p className="mt-1 text-xs leading-5 text-zinc-600">
              {t("chooseSubcategory")}
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => selectSubcategory("")}
              className="h-auto min-h-11 justify-between rounded-none border-zinc-950 bg-zinc-950 px-3 py-2 text-left text-xs font-medium text-white hover:bg-zinc-800 hover:text-white"
            >
              {t("allCategory", { category: selectedCategoryName })}
              {!subcategory && <Check className="size-4" aria-hidden="true" />}
            </Button>
            {scopedSubcategories.map((item) => subcategoryButton(item))}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {queryInputs}
      <Tabs
        value={category || "all"}
        onValueChange={(value) => selectCategory(value === "all" ? "" : value)}
        className="min-h-64 flex-row gap-0 overflow-hidden border border-zinc-300 bg-zinc-100"
      >
        <TabsList className="h-auto w-36 shrink-0 flex-col items-stretch justify-start gap-1 rounded-none border-e border-zinc-300 bg-zinc-100 p-2">
          <TabsTrigger
            value="all"
            className="h-auto min-h-10 flex-none justify-start rounded-none px-3 text-left text-xs text-zinc-700 data-[state=active]:border-zinc-950 data-[state=active]:bg-zinc-950 data-[state=active]:text-white"
          >
            <Grid2X2 className="size-3.5" />
            {t("allProducts")}
          </TabsTrigger>
          {categories.map((item) => (
            <TabsTrigger
              key={item.slug}
              value={item.slug}
              className="h-auto min-h-10 flex-none justify-start rounded-none px-3 text-left text-xs text-zinc-700 data-[state=active]:border-zinc-950 data-[state=active]:bg-zinc-950 data-[state=active]:text-white"
            >
              {item.name}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="all" className="min-w-0 bg-white p-4">
          <p className="text-xs font-semibold text-zinc-900">{t("shopByType")}</p>
          <p className="mt-1 text-xs leading-5 text-zinc-600">
            {t("browseByType")}
          </p>
          <div className="mt-4 grid gap-2">
            {subcategories.map((item) => subcategoryButton(item, true))}
          </div>
        </TabsContent>

        {categories.map((categoryItem) => {
          const categorySubcategories = subcategories.filter(
            (item) => item.category === categoryItem.slug,
          );
          const isCategorySelected =
            category === categoryItem.slug && !subcategory;

          return (
            <TabsContent
              key={categoryItem.slug}
              value={categoryItem.slug}
              className="min-w-0 bg-white p-4"
            >
              <p className="text-xs font-semibold text-zinc-900">
                {categoryItem.name}
              </p>
              <p className="mt-1 text-xs leading-5 text-zinc-600">
                {t("selectProductType")}
              </p>
              <div className="mt-4 grid gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => selectSubcategory("", categoryItem.slug)}
                  className="h-auto min-h-11 justify-between rounded-none border-zinc-950 bg-zinc-950 px-3 py-2 text-left text-xs font-medium text-white hover:bg-zinc-800 hover:text-white"
                >
                  {t("allCategory", { category: categoryItem.name })}
                  {isCategorySelected && (
                    <Check className="size-4" aria-hidden="true" />
                  )}
                </Button>
                {categorySubcategories.map((item) => subcategoryButton(item))}
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </>
  );
}
