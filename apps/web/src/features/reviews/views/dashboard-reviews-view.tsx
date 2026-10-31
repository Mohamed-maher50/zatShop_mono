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
import { useReviewsTable } from "../hooks/use-reviews-table";

const filterKeys = ["rating"] satisfies DashboardTableFilterKey[];

export function DashboardReviewsView() {
  const locale = useLocale();
  const t = useTranslations("reviews");
  const tableT = useTranslations("dashboard.table");
  const tableParams = useDataTableQueryParams({ filterKeys });
  const reviewsTable = useReviewsTable({
    labels: {
      actions: t("table.actions"),
      createdAt: t("table.createdAt"),
      customer: t("table.customer"),
      rating: t("table.rating"),
      review: t("table.review"),
    },
    locale,
    query: tableParams.query,
  });
  const filters: DashboardTableFilter[] = [
    {
      key: "rating",
      label: t("table.rating"),
      options: [1, 2, 3, 4, 5].map((rating) => ({
        label: String(rating),
        value: String(rating),
      })),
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
          columns={reviewsTable.columns}
          data={reviewsTable.rows}
          emptyMessage={tableT("empty")}
          errorMessage={reviewsTable.error ? tableT("error") : undefined}
          getRowId={(review, index) => review._id ?? `review-${index}`}
          loading={reviewsTable.loading}
          loadingLabel={tableT("loading")}
          sorting={tableParams.sorting}
          onSortingChange={tableParams.setSorting}
        />
        <CustomPagination
          disabled={reviewsTable.fetching}
          nextLabel={tableT("next")}
          page={tableParams.page}
          pageCount={reviewsTable.pageCount}
          pageSize={tableParams.pageSize}
          pageSizeLabel={tableT("pageSize")}
          previousLabel={tableT("previous")}
          summary={tableT("pagination", {
            count: reviewsTable.pageCount,
            current: tableParams.page,
            total: reviewsTable.rowCount,
          })}
          onPageChange={tableParams.setPage}
          onPageSizeChange={tableParams.setPageSize}
        />
      </div>
    </TablePageLayout>
  );
}
