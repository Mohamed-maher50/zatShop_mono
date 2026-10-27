"use client";

import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";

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
  const [category, setCategory] = useState(
    filters.category || scope.category || "",
  );
  const [subcategory, setSubcategory] = useState(filters.subcategory);
  const [openCategory, setOpenCategory] = useState<string | null>(
    scope.category || filters.category || null,
  );
  const visibleCategory = scope.category || openCategory;
  const categoryName = categories.find(
    (item) => item.slug === visibleCategory,
  )?.name;
  const visibleSubcategories = subcategories.filter(
    (item) => item.category === visibleCategory,
  );

  function selectCategory(nextCategory: string) {
    setCategory(nextCategory);
    setSubcategory("");
    setOpenCategory(nextCategory || null);
  }

  function selectSubcategory(nextSubcategory: string) {
    setCategory(visibleCategory || "");
    setSubcategory(nextSubcategory);
  }

  return (
    <div role="group" aria-label={t("categories")}>
      {!scope.category && (
        <input type="hidden" name="category" value={category} readOnly />
      )}
      {!scope.subcategory && (
        <input type="hidden" name="subcategory" value={subcategory} readOnly />
      )}

      {visibleCategory ? (
        <div>
          {!scope.category && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpenCategory(null)}
              className="mb-4 h-8 rounded-none px-0 text-xs text-muted-foreground hover:bg-transparent hover:text-foreground"
            >
              <ChevronLeft
                className="size-4 rtl:rotate-180"
                aria-hidden="true"
              />
              {t("backToCategories")}
            </Button>
          )}
          <div className="mb-4 border-s-2 border-primary ps-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              {t("categories")} / {t("subcategories")}
            </p>
            <p className="mt-1 text-lg font-semibold text-foreground">
              {categoryName}
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {t("chooseSubcategory", { category: categoryName ?? "" })}
            </p>
          </div>
          <div className="divide-y divide-border border-y border-border">
            <Button
              type="button"
              variant="ghost"
              aria-pressed={category === visibleCategory && !subcategory}
              onClick={() => selectSubcategory("")}
              className="h-auto min-h-12 w-full justify-between whitespace-normal rounded-none px-2 py-3 text-start text-sm font-normal hover:bg-muted/70"
            >
              <span>{t("allCategory", { category: categoryName ?? "" })}</span>
              {category === visibleCategory && !subcategory && (
                <Check className="size-4" aria-hidden="true" />
              )}
            </Button>
            {visibleSubcategories.map((item) => (
              <Button
                key={item.slug}
                type="button"
                variant="ghost"
                aria-pressed={
                  category === visibleCategory && subcategory === item.slug
                }
                onClick={() => selectSubcategory(item.slug)}
                className="h-auto min-h-12 w-full justify-between whitespace-normal rounded-none px-2 py-3 text-start text-sm font-normal hover:bg-muted/70"
              >
                <span>{item.name}</span>
                {category === visibleCategory && subcategory === item.slug && (
                  <Check className="size-4" aria-hidden="true" />
                )}
              </Button>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <p className="mb-4 text-xs leading-5 text-muted-foreground">
            {t("chooseCategory")}
          </p>
          <div className="divide-y divide-border border-y border-border">
            <Button
              type="button"
              variant="ghost"
              aria-pressed={!category}
              onClick={() => selectCategory("")}
              className="h-auto min-h-12 w-full justify-between rounded-none px-2 py-3 text-start text-sm font-normal hover:bg-muted/70"
            >
              <span>{t("allProducts")}</span>
              {!category && <Check className="size-4" aria-hidden="true" />}
            </Button>
            {categories.map((item) => (
              <Button
                key={item.slug}
                type="button"
                variant="ghost"
                aria-pressed={category === item.slug}
                onClick={() => selectCategory(item.slug)}
                className="h-auto min-h-12 w-full justify-between rounded-none px-2 py-3 text-start text-sm font-normal hover:bg-muted/70"
              >
                <span className="min-w-0 truncate">{item.name}</span>
                <span className="flex items-center gap-2">
                  {category === item.slug && (
                    <Check className="size-4" aria-hidden="true" />
                  )}
                  <ChevronRight
                    className="size-4 text-muted-foreground rtl:rotate-180"
                    aria-hidden="true"
                  />
                </span>
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
