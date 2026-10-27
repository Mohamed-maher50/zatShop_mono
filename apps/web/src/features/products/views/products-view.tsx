import { useTranslations } from "next-intl";

import {
  Eyebrow,
  PageBreadcrumb,
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
} from "@/components";
import { Badge } from "@/components/ui/badge";

import { CatalogueResults } from "../components/catalogue-results";
import type { CatalogueResult } from "../types/catalogue.types";

interface ProductsViewProps {
  locale: string;
  result: CatalogueResult;
}

export function ProductsView({ locale, result }: ProductsViewProps) {
  const t = useTranslations("productsPage");
  return (
    <PageContainer className="pb-8">
      <PageBreadcrumb
        label={t("breadcrumb")}
        items={[
          { label: t("home"), href: `/${locale}` },
          { label: t("products") },
        ]}
      />

      <PageHeader className="gap-6">
        <div>
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <PageTitle>{t("title")}</PageTitle>
          <PageDescription>{t("description")}</PageDescription>
        </div>
        <Badge
          variant="outline"
          className="rounded-none px-3 py-2 text-[10px] font-normal"
        >
          {t("pieces", { count: result.total })}
        </Badge>
      </PageHeader>

      <CatalogueResults result={result} basePath={`/${locale}/products`} />
    </PageContainer>
  );
}
