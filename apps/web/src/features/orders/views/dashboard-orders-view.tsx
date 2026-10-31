"use client";

import { useLocale, useTranslations } from "next-intl";

import { DataTable } from "@/components";
import {
  CustomPagination,
  DashboardTableFilters,
  TablePageLayout,
  useDataTableQueryParams,
} from "@/features/dashboard";
import type {
  DashboardTableFilter,
  DashboardTableFilterKey,
} from "@/features/dashboard";
import { useOrdersTable } from "../hooks/use-orders-table";

const filterKeys = [
  "isPaid",
  "isDelivered",
] satisfies DashboardTableFilterKey[];

export function DashboardOrdersView() {
  const locale = useLocale();
  const t = useTranslations("orders");
  const tableT = useTranslations("dashboard.table");
  const tableParams = useDataTableQueryParams({ filterKeys });
  const ordersTable = useOrdersTable({
    labels: {
      actions: t("table.actions"),
      customer: t("table.customer"),
      delivered: t("table.delivered"),
      no: tableT("no"),
      paid: t("table.paid"),
      publicId: t("table.publicId"),
      total: t("table.total"),
      yes: tableT("yes"),
    },
    locale,
    query: tableParams.query,
  });
  const booleanOptions = [
    { label: tableT("yes"), value: "true" },
    { label: tableT("no"), value: "false" },
  ];
  const filters: DashboardTableFilter[] = [
    {
      key: "isPaid",
      label: t("table.paid"),
      options: booleanOptions,
      type: "select",
    },
    {
      key: "isDelivered",
      label: t("table.delivered"),
      options: booleanOptions,
      type: "select",
    },
  ];
  return (
    <TablePageLayout subtitle={t("subtitle")} title={t("title")}>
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
          columns={ordersTable.columns}
          data={ordersTable.rows}
          emptyMessage={tableT("empty")}
          errorMessage={ordersTable.error ? tableT("error") : undefined}
          getRowId={(order, index) =>
            order._id ?? order.publicId ?? `order-${index}`
          }
          loading={ordersTable.loading}
          loadingLabel={tableT("loading")}
          sorting={tableParams.sorting}
          onSortingChange={tableParams.setSorting}
        />
        <CustomPagination
          disabled={ordersTable.fetching}
          nextLabel={tableT("next")}
          page={tableParams.page}
          pageCount={ordersTable.pageCount}
          pageSize={tableParams.pageSize}
          pageSizeLabel={tableT("pageSize")}
          previousLabel={tableT("previous")}
          summary={tableT("pagination", {
            count: ordersTable.pageCount,
            current: tableParams.page,
            total: ordersTable.rowCount,
          })}
          onPageChange={tableParams.setPage}
          onPageSizeChange={tableParams.setPageSize}
        />
      </div>
    </TablePageLayout>
  );
}
