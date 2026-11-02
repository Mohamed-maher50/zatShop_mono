"use client";

import { useTranslations } from "next-intl";

import { DataTable } from "@/components";
import {
  CustomPagination,
  DashboardTableFilters,
  TablePageLayout,
  useDataTableQueryParams,
} from "@/features/dashboard";
import { DashboardCityDialog } from "../components/dashboard-city-dialog";
import type {
  DashboardTableFilter,
  DashboardTableFilterKey,
} from "@/features/dashboard";
import { useCitiesTable } from "../hooks/use-cities-table";

const filterKeys = ["keyword"] satisfies DashboardTableFilterKey[];

export function DashboardCitiesView() {
  const t = useTranslations("cities");
  const tableT = useTranslations("dashboard.table");
  const tableParams = useDataTableQueryParams({ filterKeys });
  const citiesTable = useCitiesTable({
    labels: {
      active: t("table.active"),
      actions: t("table.actions"),
      government: t("table.government"),
      name: t("table.name"),
      no: tableT("no"),
      yes: tableT("yes"),
    },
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
      actions={<DashboardCityDialog />}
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
          columns={citiesTable.columns}
          data={citiesTable.rows}
          emptyMessage={tableT("empty")}
          errorMessage={citiesTable.error ? tableT("error") : undefined}
          getRowId={(city) => city._id}
          loading={citiesTable.loading}
          loadingLabel={tableT("loading")}
          sorting={tableParams.sorting}
          onSortingChange={tableParams.setSorting}
        />
        <CustomPagination
          disabled={citiesTable.fetching}
          nextLabel={tableT("next")}
          page={tableParams.page}
          pageCount={citiesTable.pageCount}
          pageSize={tableParams.pageSize}
          pageSizeLabel={tableT("pageSize")}
          previousLabel={tableT("previous")}
          summary={tableT("pagination", {
            count: citiesTable.pageCount,
            current: tableParams.page,
            total: citiesTable.rowCount,
          })}
          onPageChange={tableParams.setPage}
          onPageSizeChange={tableParams.setPageSize}
        />
      </div>
    </TablePageLayout>
  );
}
