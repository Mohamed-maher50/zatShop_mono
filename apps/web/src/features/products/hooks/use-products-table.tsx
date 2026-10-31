"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import type { DashboardTableQuery } from "@/features/dashboard";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import { DashboardProductActions } from "../components/dashboard-product-actions";

type ApiProduct = components["schemas"]["Product"];
const emptyProducts: ApiProduct[] = [];
interface ProductsTableLabels {
  actions: string;
  price: string;
  rating: string;
  stock: string;
  title: string;
}

export function useProductsTable({
  labels,
  locale,
  query,
}: {
  labels: ProductsTableLabels;
  locale: string;
  query: DashboardTableQuery;
}) {
  const rating = Number(query.rating);
  const productsQuery = apiQuery.useQuery(
    "get",
    "/products",
    {
      params: {
        query: {
          keyword: query.keyword,
          limit: query.limit,
          page: query.page,
          "ratingsAverage[gte]":
            Number.isFinite(rating) && rating >= 1 && rating <= 5
              ? rating
              : undefined,
          sort: query.sort,
        },
      },
    },
  );
  const numberFormatter = useMemo(
    () => new Intl.NumberFormat(locale, { currency: "EGP", style: "currency" }),
    [locale],
  );
  const columns = useMemo<DataTableColumn<ApiProduct>[]>(
    () => [
      { accessorKey: "title", enableSorting: true, header: labels.title },
      {
        accessorKey: "price",
        enableSorting: true,
        header: labels.price,
        cell: ({ row }) => numberFormatter.format(row.original.price),
      },
      { accessorKey: "stock", enableSorting: true, header: labels.stock },
      {
        accessorKey: "ratingsAverage",
        enableSorting: true,
        header: labels.rating,
        cell: ({ row }) => row.original.ratingsAverage ?? "-",
      },
      {
        id: "actions",
        header: labels.actions,
        cell: ({ row }) => <DashboardProductActions product={row.original} />,
      },
    ],
    [labels.actions, labels.price, labels.rating, labels.stock, labels.title, numberFormatter],
  );
  return {
    columns,
    error: productsQuery.error,
    fetching: productsQuery.isFetching,
    loading: productsQuery.isPending,
    pageCount: productsQuery.data?.paginationResult?.numberOfPages ?? 0,
    rowCount: productsQuery.data?.results ?? 0,
    rows: productsQuery.data?.data ?? emptyProducts,
  };
}
