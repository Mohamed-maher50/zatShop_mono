"use client";

import { useState } from "react";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import type { CatalogueResult } from "../types/catalogue.types";

export function CatalogueCategoryFilters({
  result,
}: {
  result: Pick<
    CatalogueResult,
    "filters" | "scope" | "categories" | "subcategories"
  >;
}) {
  const [category, setCategory] = useState(result.filters.category);
  const [subcategory, setSubcategory] = useState(result.filters.subcategory);
  return (
    <>
      {!result.scope.category && (
        <label className="space-y-2 text-[10px] uppercase tracking-widest text-muted-foreground">
          Category
          <NativeSelect
            name="category"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setSubcategory("");
            }}
            className="mt-2 w-full"
          >
            <NativeSelectOption value="">All categories</NativeSelectOption>
            {result.categories.map((item) => (
              <NativeSelectOption value={item.slug} key={item.slug}>
                {item.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
      )}
      {!result.scope.subcategory && (
        <label className="space-y-2 text-[10px] uppercase tracking-widest text-muted-foreground">
          Subcategory
          <NativeSelect
            name="subcategory"
            value={subcategory}
            onChange={(event) => setSubcategory(event.target.value)}
            className="mt-2 w-full"
          >
            <NativeSelectOption value="">All subcategories</NativeSelectOption>
            {result.subcategories
              .filter((item) => !category || item.category === category)
              .map((item) => (
                <NativeSelectOption
                  value={item.slug}
                  key={`${item.category}/${item.slug}`}
                >
                  {item.name}
                </NativeSelectOption>
              ))}
          </NativeSelect>
        </label>
      )}
    </>
  );
}
