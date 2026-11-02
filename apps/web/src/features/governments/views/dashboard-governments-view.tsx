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
import { DashboardGovernmentDialog } from "../components/dashboard-government-dialog";
import { useGovernmentsTable } from "../hooks/use-governments-table";

const filterKeys = ["keyword"] satisfies DashboardTableFilterKey[];

export function DashboardGovernmentsView() {
  const locale = useLocale();
  const t = useTranslations("governments");
  const tableT = useTranslations("dashboard.table");
  const tableParams = useDataTableQueryParams({ filterKeys });
  const governmentsTable = useGovernmentsTable({
    labels: {
      actions: t("table.actions"),
      code: t("table.code"),
      name: t("table.name"),
      shippingPrice: t("table.shippingPrice"),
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
  ];
  return (
    <TablePageLayout
      actions={<DashboardGovernmentDialog />}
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
          columns={governmentsTable.columns}
          data={governmentsTable.rows}
          emptyMessage={tableT("empty")}
          errorMessage={governmentsTable.error ? tableT("error") : undefined}
          getRowId={(government) => government._id}
          loading={governmentsTable.loading}
          loadingLabel={tableT("loading")}
          sorting={tableParams.sorting}
          onSortingChange={tableParams.setSorting}
        />
        <CustomPagination
          disabled={governmentsTable.fetching}
          nextLabel={tableT("next")}
          page={tableParams.page}
          pageCount={governmentsTable.pageCount}
          pageSize={tableParams.pageSize}
          pageSizeLabel={tableT("pageSize")}
          previousLabel={tableT("previous")}
          summary={tableT("pagination", {
            count: governmentsTable.pageCount,
            current: tableParams.page,
            total: governmentsTable.rowCount,
          })}
          onPageChange={tableParams.setPage}
          onPageSizeChange={tableParams.setPageSize}
        />
      </div>
    </TablePageLayout>
  );
}
