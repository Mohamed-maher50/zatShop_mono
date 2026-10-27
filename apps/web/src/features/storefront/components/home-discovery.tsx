import { ContentContainer } from "@/components";
import { CategoryMosaic } from "./category-mosaic";
import { CategoryPair } from "./category-pair";
import { CategoryProductSection } from "./category-product-section";
import { CategoryStrip } from "./category-strip";
import { CollectionSection } from "./collection-section";
import { GiftingFeature } from "./gifting-feature";
import { MugsFeature } from "./mugs-feature";
import { OurStorySection } from "./our-story-section";
import { StorefrontValues } from "./storefront-values";
import { homeCategorySections, homeProducts } from "../data/home-products";

export function HomeDiscovery({ locale }: { locale: string }) {
  const direction = locale === "ar" ? "rtl" : "ltr";
  const decor = homeProducts.filter((product) => product.category === "Decor");
  const antique = homeProducts.filter(
    (product) => product.category === "Antique",
  );
  const mugs = homeProducts.filter((product) => product.category === "Mugs");
  const rituals = homeProducts.filter(
    (product) =>
      product.category === "Self-care" || product.category === "Gifting",
  );

  return (
    <ContentContainer>
      <CategoryMosaic locale={locale} />
      <CollectionSection
        id="featured"
        eyebrow="The curated edit / 01"
        title="A few good things. And then some."
        description="A generous edit of everyday objects, thoughtful details, and new favourites."
        products={homeProducts.slice(0, 8)}
      />

      <CategoryPair locale={locale} />
      <CollectionSection
        id="decor"
        eyebrow="Make yourself at home / 02"
        title="Decor, with a point of view."
        description="Sculptural ceramics and soft silhouettes. Find your size, your shape, your finishing touch."
        products={decor}
        variant="rail"
        direction={direction}
      />

      {homeCategorySections
        .filter((section) => section.category === "Antique")
        .map((section) => (
          <CategoryProductSection
            key={section.id}
            section={section}
            index={1}
            products={antique}
          />
        ))}

      <CategoryStrip locale={locale} />
      <CollectionSection
        id="most-loved"
        eyebrow="The popular list / 03"
        title="Small things. Big favourites."
        description="An at-a-glance edit of the pieces worth a second look."
        products={[...homeProducts]
          .sort((a, b) => b.reviewCount - a.reviewCount)
          .slice(0, 6)}
        variant="compact"
      />

      <MugsFeature locale={locale} />
      <CollectionSection
        id="mugs"
        eyebrow="Pick your daily companion / 04"
        title="Mugs for every kind of morning."
        description="From a quick espresso to a slow cup of tea. Explore all sizes and sets."
        products={mugs}
        variant="rail"
        direction={direction}
      />

      <GiftingFeature />
      <CollectionSection
        id="self-care"
        eyebrow="The feel-good edit / 05"
        title="Rituals to keep. Gifts to give."
        description="Explore discovery sets, complete rituals, and beautifully considered gift boxes."
        products={rituals}
      />

      <OurStorySection locale={locale} />

      <CollectionSection
        id="new-arrivals"
        eyebrow="Keep discovering / 06"
        title="More for your everyday."
        description="There’s always another size, another detail, another favourite to discover."
        products={homeProducts.slice(12, 24)}
      />

      <StorefrontValues />
    </ContentContainer>
  );
}
