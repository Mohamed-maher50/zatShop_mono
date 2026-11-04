import { useTranslations } from "next-intl";

import { homeCategories } from "../data/home-products";
import { CategoryStripCard } from "./category-strip-card";

export function CategoryStrip({ locale }: { locale: string }) {
  const t = useTranslations("homePage");
  const names = t.raw("categoryNames") as Record<string, string>;
  return (
    <section
      aria-labelledby="browse-again-title"
      className="my-10 border-y bg-muted/50 px-5 py-10 sm:px-9"
    >
      <div className="mb-8 text-center">
        <p className="mb-2 text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
          {t("strip.eyebrow")}
        </p>
        <h2
          id="browse-again-title"
          className="text-2xl font-medium tracking-tight"
        >
          {t("strip.title")}
        </h2>
      </div>
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-8 sm:gap-x-12">
        {homeCategories.map((category) => (
          <CategoryStripCard
            key={category.href}
            category={category}
            locale={locale}
            name={names[category.slug]}
            exploreLabel={t("strip.explore")}
          />
        ))}
      </div>
    </section>
  );
}
