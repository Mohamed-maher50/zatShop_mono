import { ContentContainer } from "@/components";
import { getCollectionProducts } from "@/features/products/server";
import type { CollectionProductsQuery } from "@/features/products/server";
import { homeCategorySections, homeProducts } from "../data/home-products";
import { CategoryMosaic } from "./category-mosaic";
import { CategoryPair } from "./category-pair";
import { CategoryProductSection } from "./category-product-section";
import { CategoryStrip } from "./category-strip";
import { CollectionSection } from "./collection-section";
import { GiftingFeature } from "./gifting-feature";
import { MugsFeature } from "./mugs-feature";
import { OurStorySection } from "./our-story-section";
import { StorefrontValues } from "./storefront-values";

async function loadCollection(query: CollectionProductsQuery) {
  try {
    return { products: await getCollectionProducts(query), error: false };
  } catch (error) {
    console.error("Failed to load collection products", error);
    return { products: [], error: true };
  }
}

export async function HomeDiscovery({ locale }: { locale: string }) {
  const direction = locale === "ar" ? "rtl" : "ltr";
  const antique = homeProducts.filter(
    (product) => product.category === "Antique",
  );
  const [featured, decor, popular, mugs, rituals, newArrivals] =
    await Promise.all([
      loadCollection({ limit: 8 }),
      loadCollection({ categorySlugs: ["decor"], limit: 8 }),
      loadCollection({ limit: 6, sort: "-ratingsQuantity" }),
      loadCollection({ categorySlugs: ["mugs"], limit: 8 }),
      loadCollection({ categorySlugs: ["self-care", "gifts"], limit: 8 }),
      loadCollection({ limit: 12, page: 2 }),
    ]);

  return (
    <ContentContainer>
      <CategoryMosaic locale={locale} />
      <CollectionSection
        id="featured"
        eyebrow="The curated edit / 01"
        title="A few good things. And then some."
        description="A generous edit of everyday objects, thoughtful details, and new favourites."
        products={featured.products}
        error={featured.error}
      />

      <CategoryPair locale={locale} />
      <CollectionSection
        id="decor"
        eyebrow="Make yourself at home / 02"
        title="Decor, with a point of view."
        description="Sculptural ceramics and soft silhouettes. Find your size, your shape, your finishing touch."
        products={decor.products}
        error={decor.error}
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
        products={popular.products}
        error={popular.error}
        variant="compact"
      />

      <MugsFeature locale={locale} />
      <CollectionSection
        id="mugs"
        eyebrow="Pick your daily companion / 04"
        title="Mugs for every kind of morning."
        description="From a quick espresso to a slow cup of tea. Explore all sizes and sets."
        products={mugs.products}
        error={mugs.error}
        variant="rail"
        direction={direction}
      />

      <GiftingFeature />
      <CollectionSection
        id="self-care"
        eyebrow="The feel-good edit / 05"
        title="Rituals to keep. Gifts to give."
        description="Explore discovery sets, complete rituals, and beautifully considered gift boxes."
        products={rituals.products}
        error={rituals.error}
      />

      <OurStorySection locale={locale} />

      <CollectionSection
        id="new-arrivals"
        eyebrow="Keep discovering / 06"
        title="More for your everyday."
        description="There’s always another size, another detail, another favourite to discover."
        products={newArrivals.products}
        error={newArrivals.error}
      />

      <StorefrontValues />
    </ContentContainer>
  );
}
