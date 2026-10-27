import {
  Eyebrow,
  PageBreadcrumb,
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
} from "@/components";
import { Badge } from "@/components/ui/badge";
import type { CategorySummary } from "../types/category.types";
import { CatalogCategoryCard } from "../components/catalog-category-card";

export function CategoriesView({
  locale,
  categories,
}: {
  locale: string;
  categories: CategorySummary[];
}) {
  return (
    <PageContainer className="pb-20">
      <PageBreadcrumb
        label="Breadcrumb"
        items={[{ label: "Home", href: `/${locale}` }, { label: "Categories" }]}
      />
      <PageHeader>
        <div>
          <Eyebrow>Find your kind of good</Eyebrow>
          <PageTitle>A world of good things.</PageTitle>
          <PageDescription className="max-w-lg">
            Discover the collections, explore the details, and find the pieces
            that feel like you.
          </PageDescription>
        </div>
        <Badge
          variant="outline"
          className="rounded-none px-3 py-2 text-[10px] font-normal"
        >
          {categories.length} collections ·{" "}
          {categories.reduce((sum, category) => sum + category.productCount, 0)}{" "}
          products
        </Badge>
      </PageHeader>
      <div className="grid gap-x-6 gap-y-12 md:grid-cols-2">
        {categories.map((category, index) => (
          <CatalogCategoryCard
            key={category.slug}
            category={category}
            index={index}
            locale={locale}
          />
        ))}
      </div>
    </PageContainer>
  );
}
