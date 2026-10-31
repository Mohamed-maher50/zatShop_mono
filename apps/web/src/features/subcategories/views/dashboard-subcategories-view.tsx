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
import { useSubcategoriesTable } from "../hooks/use-subcategories-table";
import { DashboardSubcategoryDialog } from "../components/dashboard-subcategory-dialog";

const filterKeys = ["keyword"] satisfies DashboardTableFilterKey[];

export function DashboardSubcategoriesView() {
  const locale = useLocale();
  const t = useTranslations("subcategories");
  const tableT = useTranslations("dashboard.table");
  const tableParams = useDataTableQueryParams({ filterKeys });
  const subcategoriesTable = useSubcategoriesTable({
    labels: {
      actions: t("table.actions"),
      category: t("table.category"),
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
    <TablePageLayout actions={<DashboardSubcategoryDialog />} subtitle={t("subtitle")} title={t("title")}>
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
          columns={subcategoriesTable.columns}
          data={subcategoriesTable.rows}
          emptyMessage={tableT("empty")}
          errorMessage={subcategoriesTable.error ? tableT("error") : undefined}
          getRowId={(subcategory, index) =>
            subcategory._id ??
            subcategory.slug ??
            `${subcategory.name}-${index}`
          }
          loading={subcategoriesTable.loading}
          loadingLabel={tableT("loading")}
          sorting={tableParams.sorting}
          onSortingChange={tableParams.setSorting}
        />
        <CustomPagination
          disabled={subcategoriesTable.fetching}
          nextLabel={tableT("next")}
          page={tableParams.page}
          pageCount={subcategoriesTable.pageCount}
          pageSize={tableParams.pageSize}
          pageSizeLabel={tableT("pageSize")}
          previousLabel={tableT("previous")}
          summary={tableT("pagination", {
            count: subcategoriesTable.pageCount,
            current: tableParams.page,
            total: subcategoriesTable.rowCount,
          })}
          onPageChange={tableParams.setPage}
          onPageSizeChange={tableParams.setPageSize}
        />
      </div>
    </TablePageLayout>
  );
}
