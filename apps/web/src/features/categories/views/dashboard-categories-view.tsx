import { PageContainer, PageHeader, PageTitle, Paragraph } from "@/components";
import type { components } from "@/lib/api.lib";
import { DashboardCategoryCreateDialog } from "../components/dashboard-category-create-dialog";
import { DashboardCategoriesDataTable } from "../components/dashboard-categories-data-table";

type ApiCategory = components["schemas"]["Category"];

interface DashboardCategoriesViewProps {
  categoryCount: string;
  categoryNames: Record<string, string>;
  categories: ApiCategory[];
  emptyMessage: string;
  nameLabel: string;
  slugLabel: string;
  page: number;
  pageCount: number;
  total: number;
  paginationLabel: string;
  previousLabel: string;
  nextLabel: string;
  pageLabelTemplate: string;
  jumpForwardLabel: string;
  jumpBackwardLabel: string;
  subtitle: string;
  title: string;
}

export function DashboardCategoriesView({
  categoryCount,
  categoryNames,
  categories,
  emptyMessage,
  nameLabel,
  slugLabel,
  page,
  pageCount,
  total,
  paginationLabel,
  previousLabel,
  nextLabel,
  pageLabelTemplate,
  jumpForwardLabel,
  jumpBackwardLabel,
  subtitle,
  title,
}: DashboardCategoriesViewProps) {
  return (
    <PageContainer variant="dashboard">
      <PageHeader
        variant="dashboard"
        className="flex items-start justify-between gap-4"
      >
        <div>
          <PageTitle variant="dashboard">{title}</PageTitle>
          <Paragraph muted className="mt-2 leading-normal md:text-base">
            {subtitle}
          </Paragraph>
        </div>
        <DashboardCategoryCreateDialog />
      </PageHeader>

      <p className="mb-3 text-sm text-muted-foreground">{categoryCount}</p>
      <DashboardCategoriesDataTable
        categories={categories}
        categoryNames={categoryNames}
        emptyMessage={emptyMessage}
        nameLabel={nameLabel}
        slugLabel={slugLabel}
        page={page}
        pageCount={pageCount}
        total={total}
        paginationLabel={paginationLabel}
        previousLabel={previousLabel}
        nextLabel={nextLabel}
        pageLabelTemplate={pageLabelTemplate}
        jumpForwardLabel={jumpForwardLabel}
        jumpBackwardLabel={jumpBackwardLabel}
      />
    </PageContainer>
  );
}
