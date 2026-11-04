import { useTranslations } from "next-intl";

import { Eyebrow, SectionTitle } from "@/components";
import { ProductCard } from "@/features/products";
import type { homeCategorySections, homeProducts } from "../data/home-products";
import { categoryScenes } from "../data/home-products";
import { CategoryFeatureCard } from "./category-feature-card";

interface CategoryProductSectionProps {
  section: (typeof homeCategorySections)[number];
  products: typeof homeProducts;
  index: number;
}

export function CategoryProductSection({
  section,
  products,
  index,
}: CategoryProductSectionProps) {
  const t = useTranslations("homePage.antiqueFeature");
  return (
    <section
      id={section.id}
      aria-labelledby={`${section.id}-title`}
      className="scroll-mt-36 border-t py-12 sm:py-16"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow className="mb-3">
            {t("eyebrow")} / 0{index + 1}
          </Eyebrow>
          <SectionTitle id={`${section.id}-title`}>{t("title")}</SectionTitle>
        </div>
        <p className="text-xs text-muted-foreground">
          {t("pieceCount", { count: products.length })}
        </p>
      </div>
      <div className="grid items-start gap-7 lg:grid-cols-[0.85fr_1.15fr]">
        <CategoryFeatureCard
          image={categoryScenes.antique}
          imageAlt={t("imageAlt")}
          eyebrow={t("cardEyebrow")}
          title={t("cardTitle")}
          description={t("cardDescription")}
          href="#categories"
          linkLabel={t("link")}
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6">
          {products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </div>
    </section>
  );
}
