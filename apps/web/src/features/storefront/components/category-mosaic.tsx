import { Paragraph, SectionTitle } from "@/components";
import { useTranslations } from "next-intl";
import { homeCategories } from "../data/home-products";
import { CategoryMosaicCard } from "./category-mosaic-card";

export function CategoryMosaic() {
  const t = useTranslations("homePage");
  const names = t.raw("categoryNames") as Record<string, string>;
  const descriptions = t.raw("categoryDescriptions") as Record<string, string>;

  return (
    <section
      id="categories"
      aria-labelledby="categories-title"
      className="scroll-mt-36 py-16 sm:py-24"
    >
      <div className="mb-9 flex flex-col gap-3 border-t border-border pt-8 sm:mb-11 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="max-w-md">
          <SectionTitle id="categories-title">
            {t("categoriesTitle")}
          </SectionTitle>
        </div>
        <Paragraph size="small" muted className="max-w-xs">
          {t("categoriesDescription")}
        </Paragraph>
      </div>
      <div className="grid gap-4 md:grid-cols-3 md:gap-5">
        {homeCategories.slice(0, 3).map((category, index) => (
          <CategoryMosaicCard
            key={category.href}
            category={category}
            index={index}
            name={names[category.slug]}
            description={descriptions[category.slug]}
          />
        ))}
      </div>
    </section>
  );
}
