import "server-only";

import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Paragraph, SectionTitle } from "@/components";
import { Button } from "@/components/ui/button";
import type { ProductsQuery } from "@/features/products/server";
import { getProducts } from "@/features/products/server";
import { CollectionProducts } from "../components/collection-products";

interface CollectionSectionProps {
  id: string;
  title: string;
  description: string;
  query: ProductsQuery;
  variant?: "grid" | "rail" | "compact";
}

export async function CollectionSection({
  id,
  title,
  description,
  query,
  variant = "grid",
}: CollectionSectionProps) {
  const t = await getTranslations("homePage.collection");
  let firstPage: Awaited<ReturnType<typeof getProducts>> | undefined;

  try {
    firstPage = await getProducts(query);
  } catch (cause) {
    console.error("Failed to load collection products", cause);
  }

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-28 py-12 sm:py-16"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5 sm:mb-10">
        <div>
          <SectionTitle id={`${id}-title`}>{title}</SectionTitle>
          <Paragraph muted className="mt-3 max-w-md leading-6">
            {description}
          </Paragraph>
        </div>
        <Button variant="link" asChild className="h-auto gap-2 px-0 text-xs">
          <a href="#categories">
            {t("explore")} <ArrowUpRight className="size-4" />
          </a>
        </Button>
      </div>

      {!firstPage || !firstPage.data ? (
        <p
          role="alert"
          className="border bg-muted/40 px-6 py-12 text-center text-sm text-muted-foreground"
        >
          {t("unavailable")}
        </p>
      ) : firstPage.data.length === 0 ? (
        <p
          role="status"
          className="border bg-muted/40 px-6 py-12 text-center text-sm text-muted-foreground"
        >
          {t("empty")}
        </p>
      ) : (
        <CollectionProducts
          firstPage={firstPage}
          query={query}
          title={title}
          variant={variant}
        />
      )}
    </section>
  );
}
