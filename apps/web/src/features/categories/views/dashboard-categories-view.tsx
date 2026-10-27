import { PageContainer, PageHeader, PageTitle, Paragraph } from "@/components";
import type { components } from "@/lib/api.lib";
import { getCategoryImageUrl } from "@/lib/tanstask.lib";

type ApiCategory = components["schemas"]["Category"];

interface DashboardCategoriesViewProps {
  categoryCount: string;
  categoryNames: Record<string, string>;
  categories: ApiCategory[];
  subtitle: string;
  title: string;
}

export function DashboardCategoriesView({
  categoryCount,
  categoryNames,
  categories,
  subtitle,
  title,
}: DashboardCategoriesViewProps) {
  return (
    <PageContainer variant="dashboard">
      <PageHeader variant="dashboard">
        <PageTitle variant="dashboard">{title}</PageTitle>
        <Paragraph muted className="mt-2 leading-normal md:text-base">
          {subtitle}
        </Paragraph>
      </PageHeader>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="border-b border-border px-4 py-3 text-sm text-muted-foreground">
          {categoryCount}
        </div>
        <ul className="divide-y divide-border">
          {categories.map((category) => (
            <li
              className="flex items-center justify-between gap-4 px-4 py-3"
              key={category._id ?? category.slug ?? category.name}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  aria-hidden="true"
                  className="size-12 shrink-0 rounded-md bg-muted bg-cover bg-center"
                  style={{
                    backgroundImage: `url(${getCategoryImageUrl(category.image)})`,
                  }}
                />
                <span className="truncate font-medium text-foreground">
                  {categoryNames[category.slug ?? ""] ?? category.name}
                </span>
              </div>
              {category.slug && (
                <code className="rounded bg-muted px-2 py-1 text-xs text-muted-foreground">
                  {category.slug}
                </code>
              )}
            </li>
          ))}
        </ul>
      </div>
    </PageContainer>
  );
}
