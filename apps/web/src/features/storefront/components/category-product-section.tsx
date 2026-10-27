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
  return (
    <section
      id={section.id}
      aria-labelledby={`${section.id}-title`}
      className="scroll-mt-36 border-t py-12 sm:py-16"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow className="mb-3">
            {section.eyebrow} / 0{index + 1}
          </Eyebrow>
          <SectionTitle id={`${section.id}-title`}>
            {section.title}, with a story.
          </SectionTitle>
        </div>
        <p className="text-xs text-muted-foreground">
          {products.length} considered pieces
        </p>
      </div>
      <div className="grid items-start gap-7 lg:grid-cols-[0.85fr_1.15fr]">
        <CategoryFeatureCard
          image={categoryScenes.antique}
          imageAlt="Collected vintage-inspired objects: mantel clock, candlesticks, frames, books and decorative bowls"
          eyebrow="The collector’s corner"
          title={section.subtitle}
          description={section.description}
          href="#categories"
          linkLabel="Discover another collection"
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
