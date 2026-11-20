import { useTranslations } from "next-intl";
import {
  Eyebrow,
  PageBreadcrumb,
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
} from "@/components";
import { SearchCatalogueResults } from "../components/search-catalogue-results";
import type { SearchCatalogueResult } from "../types/search-catalogue.types";

export function SearchView({ result }: { result: SearchCatalogueResult }) {
  const t = useTranslations("searchPage");
  return (
    <PageContainer>
      <PageBreadcrumb
        label={t("breadcrumb")}
        items={[{ label: t("home"), href: "/" }, { label: t("search") }]}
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
      <SearchCatalogueResults result={result} />
    </PageContainer>
  );
}
