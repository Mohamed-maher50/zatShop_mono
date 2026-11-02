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
import { DashboardCouponDialog } from "../components/dashboard-coupon-dialog";
import { useCouponsTable } from "../hooks/use-coupons-table";

const filterKeys = ["keyword", "active"] satisfies DashboardTableFilterKey[];

export function DashboardCouponsView() {
  const locale = useLocale();
  const t = useTranslations("coupons");
  const tableT = useTranslations("dashboard.table");
  const tableParams = useDataTableQueryParams({ filterKeys });
  const couponsTable = useCouponsTable({
    labels: {
      active: t("table.active"),
      actions: t("table.actions"),
      discount: t("table.discount"),
      expire: t("table.expire"),
      fixed: t("form.fixed"),
      name: t("table.name"),
      no: tableT("no"),
      percentage: t("form.percentage"),
      type: t("table.type"),
      yes: tableT("yes"),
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
      key: "active",
      label: t("table.active"),
      options: [
        { label: tableT("yes"), value: "true" },
        { label: tableT("no"), value: "false" },
      ],
      type: "select",
    },
  ];
  return (
    <TablePageLayout
      actions={<DashboardCouponDialog />}
      subtitle={t("subtitle")}
      title={t("title")}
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
          columns={couponsTable.columns}
          data={couponsTable.rows}
          emptyMessage={tableT("empty")}
          errorMessage={couponsTable.error ? tableT("error") : undefined}
          getRowId={(coupon, index) => coupon._id ?? `${coupon.name}-${index}`}
          loading={couponsTable.loading}
          loadingLabel={tableT("loading")}
          sorting={tableParams.sorting}
          onSortingChange={tableParams.setSorting}
        />
        <CustomPagination
          disabled={couponsTable.fetching}
          nextLabel={tableT("next")}
          page={tableParams.page}
          pageCount={couponsTable.pageCount}
          pageSize={tableParams.pageSize}
          pageSizeLabel={tableT("pageSize")}
          previousLabel={tableT("previous")}
          summary={tableT("pagination", {
            count: couponsTable.pageCount,
            current: tableParams.page,
            total: couponsTable.rowCount,
          })}
          onPageChange={tableParams.setPage}
          onPageSizeChange={tableParams.setPageSize}
        />
      </div>
    </TablePageLayout>
  );
}
