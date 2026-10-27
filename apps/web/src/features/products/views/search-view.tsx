import { useTranslations } from "next-intl";
import {
  Eyebrow,
  PageBreadcrumb,
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
} from "@/components";
import { CatalogueResults } from "../components/catalogue-results";
import type { CatalogueResult } from "../types/catalogue.types";

export function SearchView({
  locale,
  result,
}: {
  locale: string;
  result: CatalogueResult;
}) {
  const t = useTranslations("searchPage");
  return (
    <PageContainer>
      <PageBreadcrumb
        label={t("breadcrumb")}
        items={[
          { label: t("home"), href: `/${locale}` },
          { label: t("search") },
        ]}
      />
      <PageHeader className="block pb-9 sm:pb-12">
        <Eyebrow>{t("eyebrow")}</Eyebrow>
        <PageTitle className="max-w-3xl break-words">
          {result.filters.q
            ? t("resultsFor", { query: result.filters.q })
            : t("title")}
        </PageTitle>
        <PageDescription className="max-w-none">
          {t("description")}
        </PageDescription>
      </PageHeader>
      <CatalogueResults result={result} basePath={`/${locale}/search`} />
    </PageContainer>
  );
}
