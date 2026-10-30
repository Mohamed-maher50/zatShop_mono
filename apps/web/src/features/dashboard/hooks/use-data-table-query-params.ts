"use client";

import { useEffect, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { functionalUpdate } from "@tanstack/react-table";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useForm } from "react-hook-form";

import type { OnChangeFn, SortingState } from "@tanstack/react-table";

import {
  dashboardTableFilterDefaults,
  dashboardTableFilterSchema,
} from "../schemas/dashboard-table-filter.schema";
import type { DashboardTableFilterValues } from "../schemas/dashboard-table-filter.schema";
import type {
  DashboardTableFilterKey,
  DashboardTableQuery,
} from "../types/dashboard-table.types";

const tableQueryParsers = {
  active: parseAsString,
  brand: parseAsString,
  category: parseAsString,
  government_id: parseAsString,
  isActive: parseAsString,
  isDelivered: parseAsString,
  isPaid: parseAsString,
  keyword: parseAsString,
  limit: parseAsInteger.withDefault(10),
  page: parseAsInteger.withDefault(1),
  product: parseAsString,
  rating: parseAsString,
  role: parseAsString,
  sort: parseAsString,
  status: parseAsString,
  subject: parseAsString,
};

export function useDataTableQueryParams({
  filterKeys,
}: {
  filterKeys: DashboardTableFilterKey[];
}) {
  const [params, setParams] = useQueryStates(tableQueryParsers, {
    history: "replace",
  });
  const form = useForm<DashboardTableFilterValues>({
    defaultValues: dashboardTableFilterDefaults,
    resolver: zodResolver(dashboardTableFilterSchema),
  });
  const formValues = useMemo(
    () =>
      filterKeys.reduce<DashboardTableFilterValues>(
        (values, key) => {
          values[key] = params[key] ?? "";
          return values;
        },
        { ...dashboardTableFilterDefaults },
      ),
    [
      filterKeys,
      params.active,
      params.brand,
      params.category,
      params.government_id,
      params.isActive,
      params.isDelivered,
      params.isPaid,
      params.keyword,
      params.product,
      params.rating,
      params.role,
      params.status,
      params.subject,
    ],
  );
  const sorting = useMemo<SortingState>(
    () =>
      params.sort
        ?.split(",")
        .filter(Boolean)
        .map((field) => ({
          desc: field.startsWith("-"),
          id: field.replace(/^-/, ""),
        })) ?? [],
    [params.sort],
  );
  const page = Math.max(params.page, 1);
  const pageSize = [10, 20, 50].includes(params.limit) ? params.limit : 10;

  useEffect(() => {
    form.reset(formValues);
  }, [form, formValues]);

  const onSubmit = form.handleSubmit(async (nextValues) => {
    await setParams({
      ...Object.fromEntries(
        filterKeys.map((key) => [key, nextValues[key] || null]),
      ),
      page: null,
    });
  });

  async function reset() {
    form.reset(dashboardTableFilterDefaults);
    await setParams({
      ...Object.fromEntries(filterKeys.map((key) => [key, null])),
      page: null,
    });
  }

  async function setPage(nextPage: number) {
    const normalizedPage = Math.max(1, nextPage);
    await setParams({ page: normalizedPage === 1 ? null : normalizedPage });
  }

  async function setPageSize(nextPageSize: number) {
    await setParams({
      limit: nextPageSize === 10 ? null : nextPageSize,
      page: null,
    });
  }

  const setSorting: OnChangeFn<SortingState> = (updater) => {
    const nextSorting = functionalUpdate(updater, sorting);
    const sort =
      nextSorting.map(({ desc, id }) => `${desc ? "-" : ""}${id}`).join(",") ||
      null;

    void setParams({ page: null, sort });
  };

  const query: DashboardTableQuery = {
    active: params.active ?? undefined,
    brand: params.brand ?? undefined,
    category: params.category ?? undefined,
    government_id: params.government_id ?? undefined,
    isActive: params.isActive ?? undefined,
    isDelivered: params.isDelivered ?? undefined,
    isPaid: params.isPaid ?? undefined,
    keyword: params.keyword ?? undefined,
    limit: pageSize,
    page,
    product: params.product ?? undefined,
    rating: params.rating ?? undefined,
    role: params.role ?? undefined,
    sort: params.sort ?? undefined,
    status: params.status ?? undefined,
    subject: params.subject ?? undefined,
  };

  return {
    form,
    onSubmit,
    page,
    pageSize,
    query,
    reset,
    setPage,
    setPageSize,
    setSorting,
    sorting,
  };
}
