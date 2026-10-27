import { Eyebrow, Paragraph, SectionTitle } from "@/components";
import { homeCategories } from "../data/home-products";
import { CategoryMosaicCard } from "./category-mosaic-card";

export function CategoryMosaic({ locale }: { locale: string }) {
  return (
    <section
      id="categories"
      aria-labelledby="categories-title"
      className="scroll-mt-36 py-14 sm:py-20"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow className="mb-3">More than objects. A way to live.</Eyebrow>
          <SectionTitle id="categories-title">Find your world.</SectionTitle>
        </div>
        <Paragraph size="small" muted className="max-w-xs">
          Explore whole collections, styled for the spaces and moments that
          matter.
        </Paragraph>
      </div>
      <div className="grid gap-4 md:grid-cols-[1.1fr_1fr] md:grid-rows-[230px_230px]">
        {homeCategories.slice(0, 3).map((category, index) => (
          <CategoryMosaicCard
            key={category.name}
            category={category}
            index={index}
            locale={locale}
          />
        ))}
      </div>
    </section>
  );
}
