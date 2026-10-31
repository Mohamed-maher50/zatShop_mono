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
import { DashboardCategoryDialog } from "../components/dashboard-category-dialog";
import { useCategoriesTable } from "../hooks/use-categories-table";

const filterKeys = ["keyword"] satisfies DashboardTableFilterKey[];

export function DashboardCategoriesView() {
  const locale = useLocale();
  const t = useTranslations("categories");
  const tableT = useTranslations("dashboard.table");
  const tableParams = useDataTableQueryParams({ filterKeys });
  const categoriesTable = useCategoriesTable({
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
    <TablePageLayout
      actions={<DashboardCategoryDialog />}
      subtitle={t("subTitle")}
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
          columns={categoriesTable.columns}
          data={categoriesTable.rows}
          emptyMessage={tableT("empty")}
          errorMessage={categoriesTable.error ? tableT("error") : undefined}
          getRowId={(category, index) =>
            category._id ?? category.slug ?? `${category.name}-${index}`
          }
          loading={categoriesTable.loading}
          loadingLabel={tableT("loading")}
          sorting={tableParams.sorting}
          onSortingChange={tableParams.setSorting}
        />
        <CustomPagination
          disabled={categoriesTable.fetching}
          nextLabel={tableT("next")}
          page={tableParams.page}
          pageCount={categoriesTable.pageCount}
          pageSize={tableParams.pageSize}
          pageSizeLabel={tableT("pageSize")}
          previousLabel={tableT("previous")}
          summary={tableT("pagination", {
            count: categoriesTable.pageCount,
            current: tableParams.page,
            total: categoriesTable.rowCount,
          })}
          onPageChange={tableParams.setPage}
          onPageSizeChange={tableParams.setPageSize}
        />
      </div>
    </TablePageLayout>
  );
}
