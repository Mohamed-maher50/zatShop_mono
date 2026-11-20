import {
  Eyebrow,
  PageBreadcrumb,
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
} from "@/components";
import { Badge } from "@/components/ui/badge";

import { getTranslations } from "next-intl/server";
import { SearchCatalogueResults } from "../components/search-catalogue-results";
import type { SearchCatalogueResult } from "../types/search-catalogue.types";
interface ProductsViewProps {
  result: SearchCatalogueResult;
}

export async function ProductsView({ result }: ProductsViewProps) {
  const t = await getTranslations("productsPage");

  return (
    <PageContainer className="pb-8">
      <PageBreadcrumb
        label={t("breadcrumb")}
        items={[{ label: t("home"), href: "/" }, { label: t("products") }]}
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

      <SearchCatalogueResults result={result} />
    </PageContainer>
  );
}
