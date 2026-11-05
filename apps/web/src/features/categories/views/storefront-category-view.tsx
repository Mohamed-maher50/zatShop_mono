import Link from "next/link";
import { getTranslations } from "next-intl/server";

import {
  PageBreadcrumb,
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
} from "@/components";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/features/products";
import type { CollectionProduct } from "@/features/products";
import type { StorefrontCategory } from "../types/category.types";

export async function StorefrontCategoryView({
  category,
  locale,
  products,
  error = false,
}: {
  category: StorefrontCategory;
  locale: string;
  products: readonly CollectionProduct[];
  error?: boolean;
}) {
  const t = await getTranslations("categories.storefront");
  const homeT = await getTranslations("homePage");
  const names = homeT.raw("categoryNames") as Record<string, string>;
  const categoryName = names[category.slug] ?? category.name;

  return (
    <PageContainer className="pb-20">
      <PageBreadcrumb
        label={t("breadcrumb")}
        items={[
          { label: t("home"), href: `/${locale}` },
          { label: t("categories"), href: `/${locale}/categories` },
          { label: categoryName },
        ]}
      />
      <PageHeader className="border-b pb-8">
        <div>
          <PageTitle>{categoryName}</PageTitle>
          <PageDescription>{t("description")}</PageDescription>
        </div>
      </PageHeader>
      {error || products.length === 0 ? (
        <div
          role={error ? "alert" : "status"}
          className="border-b py-16 text-center"
        >
          <p className="text-sm text-muted-foreground">
            {error ? t("unavailable") : t("empty")}
          </p>
          <Button asChild variant="outline" className="mt-6 rounded-none">
            <Link href={`/${locale}/categories`}>{t("allCategories")}</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 pt-8 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      )}
    </PageContainer>
  );
}
