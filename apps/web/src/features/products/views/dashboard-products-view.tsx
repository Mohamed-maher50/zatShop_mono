"use client";

import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";

import { DataTable } from "@/components";
import { Button } from "@/components/ui";
import type {
  DashboardTableFilter,
  DashboardTableFilterKey,
} from "@/features/dashboard";
import {
  CustomPagination,
  DashboardTableFilters,
  TablePageLayout,
  useDataTableQueryParams,
} from "@/features/dashboard";
import { useProductsTable } from "../hooks/use-products-table";
const filterKeys = ["keyword", "rating"] satisfies DashboardTableFilterKey[];

export function DashboardProductsView() {
  const locale = useLocale();
  const t = useTranslations("products");
  const tableT = useTranslations("dashboard.table");
  const tableParams = useDataTableQueryParams({ filterKeys });
  const productsTable = useProductsTable({
    labels: {
      actions: t("table.actions"),
      price: t("table.price"),
      rating: t("table.rating"),
      stock: t("table.stock"),
      title: t("table.title"),
    },
    locale,
    query: tableParams.query,
  });
  const filters: DashboardTableFilter[] = [
    {
      key: "keyword",
      label: t("table.search"),
      placeholder: t("table.search"),
      type: "search",
    },
    {
      key: "rating",
      label: t("table.rating"),
      options: [1, 2, 3, 4, 5].map((rating) => ({
        label: `${rating}+`,
        value: String(rating),
      })),
      type: "select",
    },
  ];
  return (
    <TablePageLayout
      actions={
        <Button asChild>
          <Link href={`/${locale}/dashboard/products/new`}>
            {t("form.trigger")}
          </Link>
        </Button>
      }
      subtitle={t("subtitle")}
      title={t("products")}
    >
      <DashboardTableFilters
        allLabel={tableT("all")}
        applyLabel={tableT("apply")}
        clearLabel={tableT("clear")}
        filters={filters}
        form={tableParams.form}
        label={tableT("filters")}
        onReset={tableParams.reset}
        onSubmit={tableParams.onSubmit}
      />
      <div className="flex flex-col gap-4">
        <DataTable
          columns={productsTable.columns}
          data={productsTable.rows}
          emptyMessage={tableT("empty")}
          errorMessage={productsTable.error ? tableT("error") : undefined}
          getRowId={(product, index) =>
            product._id ?? `${product.slug}-${index}`
          }
          loading={productsTable.loading}
          loadingLabel={tableT("loading")}
          sorting={tableParams.sorting}
          onSortingChange={tableParams.setSorting}
        />
        <CustomPagination
          disabled={productsTable.fetching}
          nextLabel={tableT("next")}
          page={tableParams.page}
          pageCount={productsTable.pageCount}
          pageSize={tableParams.pageSize}
          pageSizeLabel={tableT("pageSize")}
          previousLabel={tableT("previous")}
          summary={tableT("pagination", {
            count: productsTable.pageCount,
            current: tableParams.page,
            total: productsTable.rowCount,
          })}
          onPageChange={tableParams.setPage}
          onPageSizeChange={tableParams.setPageSize}
        />
      </div>
    </TablePageLayout>
  );
}
