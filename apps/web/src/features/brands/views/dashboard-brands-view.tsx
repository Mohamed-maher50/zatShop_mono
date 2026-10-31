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
import { useBrandsTable } from "../hooks/use-brands-table";
import { DashboardBrandDialog } from "../components/dashboard-brand-dialog";

const filterKeys = ["keyword"] satisfies DashboardTableFilterKey[];

export function DashboardBrandsView() {
  const locale = useLocale();
  const t = useTranslations("brands");
  const tableT = useTranslations("dashboard.table");
  const tableParams = useDataTableQueryParams({ filterKeys });
  const brandsTable = useBrandsTable({
    labels: {
      actions: t("table.actions"),
      createdAt: t("table.createdAt"),
      name: t("table.name"),
      slug: t("table.slug"),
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
    <TablePageLayout actions={<DashboardBrandDialog />} subtitle={t("subtitle")} title={t("title")}>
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
          columns={brandsTable.columns}
          data={brandsTable.rows}
          emptyMessage={tableT("empty")}
          errorMessage={brandsTable.error ? tableT("error") : undefined}
          getRowId={(brand, index) =>
            brand._id ?? brand.slug ?? `${brand.name}-${index}`
          }
          loading={brandsTable.loading}
          loadingLabel={tableT("loading")}
          sorting={tableParams.sorting}
          onSortingChange={tableParams.setSorting}
        />
        <CustomPagination
          disabled={brandsTable.fetching}
          nextLabel={tableT("next")}
          page={tableParams.page}
          pageCount={brandsTable.pageCount}
          pageSize={tableParams.pageSize}
          pageSizeLabel={tableT("pageSize")}
          previousLabel={tableT("previous")}
          summary={tableT("pagination", {
            count: brandsTable.pageCount,
            current: tableParams.page,
            total: brandsTable.rowCount,
          })}
          onPageChange={tableParams.setPage}
          onPageSizeChange={tableParams.setPageSize}
        />
      </div>
    </TablePageLayout>
  );
}
