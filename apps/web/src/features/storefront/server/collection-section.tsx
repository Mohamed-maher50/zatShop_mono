import "server-only";

import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Paragraph, SectionTitle } from "@/components";
import { Button } from "@/components/ui/button";
import type { ProductsQuery } from "@/features/products/server";
import { LazyHomeSection } from "../components/lazy-home-section";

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

      <LazyHomeSection
        kind="collection"
        query={query}
        title={title}
        variant={variant}
      />
    </section>
  );
}
