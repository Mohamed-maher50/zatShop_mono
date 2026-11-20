"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useQueryStates } from "nuqs";
import { useForm, useWatch } from "react-hook-form";
import {
  createCatalogueFiltersSchema,
  catalogueSearchSchema,
  type CatalogueFiltersInput,
  type CatalogueSearchInput,
} from "../schemas/search-catalogue.schema";
import { searchQueryParsers, type SearchQuery } from "../shared/search-query";

export function useSearchCatalogueForm(filters: SearchQuery) {
  const t = useTranslations("catalogue");
  const filterSchema = useMemo(
    () =>
      createCatalogueFiltersSchema({
        invalidPrice: t("invalidPrice"),
        maxBelowMin: t("maxBelowMin"),
      }),
    [t],
  );
  const [, setQuery] = useQueryStates(searchQueryParsers, {
    history: "push",
    shallow: false,
  });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const searchForm = useForm<CatalogueSearchInput>({
    resolver: zodResolver(catalogueSearchSchema),
    defaultValues: { q: filters.q },
  });
  const filterForm = useForm<CatalogueFiltersInput>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      category: filters.category,
      subcategory: filters.subcategory,
      min: filters.min,
      max: filters.max,
      sort: filters.sort,
    },
  });
  const category = useWatch({ control: filterForm.control, name: "category" });
  const { reset: resetSearch } = searchForm;
  const { reset: resetFilters } = filterForm;

  useEffect(() => {
    resetSearch({ q: filters.q });
    resetFilters({
      category: filters.category,
      subcategory: filters.subcategory,
      min: filters.min,
      max: filters.max,
      sort: filters.sort,
    });
  }, [
    filters.q,
    filters.category,
    filters.subcategory,
    filters.min,
    filters.max,
    filters.sort,
    resetSearch,
    resetFilters,
  ]);

  const onSearch = searchForm.handleSubmit(async ({ q }) => {
    await setQuery({ q: q || null, page: null });
  });

  const onFilters = filterForm.handleSubmit(async (values) => {
    await setQuery({
      category: values.category || null,
      subcategory:
        values.category && values.subcategory ? values.subcategory : null,
      min: values.min || null,
      max: values.max || null,
      sort: values.sort === "featured" ? null : values.sort,
      page: null,
    });
    setFiltersOpen(false);
  });

  async function clearFilters() {
    filterForm.reset({
      category: "",
      subcategory: "",
      min: "",
      max: "",
      sort: "featured",
    });
    await setQuery({
      category: null,
      subcategory: null,
      min: null,
      max: null,
      sort: null,
      page: null,
    });
    setFiltersOpen(false);
  }

  return {
    searchForm,
    filterForm,
    category,
    filtersOpen,
    setFiltersOpen,
    onSearch,
    onFilters,
    clearFilters,
    setPage: async (page: number) =>
      setQuery({ page: page <= 1 ? null : page }),
    resetAll: async () => setQuery(null),
  };
}
