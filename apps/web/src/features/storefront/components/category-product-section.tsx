import { Eyebrow, SectionTitle } from "@/components";
import { ProductCard } from "@/features/products";
import { getTranslations } from "next-intl/server";
import type { homeCategorySections, homeProducts } from "../data/home-products";

interface CategoryProductSectionProps {
  section: (typeof homeCategorySections)[number];
  products: typeof homeProducts;
  index: number;
}

export async function CategoryProductSection({
  section,
  products,
  index,
}: CategoryProductSectionProps) {
  const t = await getTranslations("homePage.antiqueFeature");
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
      </div>
      <div className="grid items-start gap-7 ">
        <div className="grid grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
          {products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </div>
    </section>
  );
}
