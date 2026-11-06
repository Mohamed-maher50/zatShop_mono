import { ContentContainer } from "@/components";
import { getStorefrontCategoryPage } from "@/features/categories/server";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import {
  CollectionProductsQuery,
  getCollectionProducts,
} from "../../products/server";
import { CategoryMosaic } from "../components/category-mosaic";
import { CategoryPair } from "../components/category-pair";
import { CategoryProductSection } from "../components/category-product-section";
import { CategoryStrip } from "../components/category-strip";
import { CategoryStripSkeleton } from "../components/category-strip-skeleton";
import { GiftingFeature } from "../components/gifting-feature";
import { HomeHero } from "../components/home-hero";
import { MugsFeature } from "../components/mugs-feature";
import { OfferEditorial } from "../components/offer-editorial";
import { OfferSpotlight } from "../components/offer-spotlight";
import { OurStorySection } from "../components/our-story-section";
import { StorefrontValues } from "../components/storefront-values";
import { homeCategorySections, homeProducts } from "../data/home-products";
import { CollectionSection } from "../server";

interface HomeViewProps {
  locale: string;
}
async function loadCollection(locale: string, query: CollectionProductsQuery) {
  try {
    return {
      products: await getCollectionProducts({ ...query, locale }),
      error: false,
    };
  } catch (error) {
    console.error("Failed to load collection products", error);
    return { products: [], error: true };
  }
}

async function LoadedCategoryStrip() {
  const { categories } = await getStorefrontCategoryPage(1);

  return <CategoryStrip categories={categories} />;
}

export async function HomeView({ locale }: HomeViewProps) {
  const t = await getTranslations("homePage");
  const antique = homeProducts.filter(
    (product) => product.category === "Antique",
  );
  const [featured, decor, popular, mugs, rituals, newArrivals] =
    await Promise.all([
      loadCollection(locale, { limit: 8 }),
      loadCollection(locale, { categorySlugs: ["decor"], limit: 8 }),
      loadCollection(locale, { limit: 6, sort: "-ratingsQuantity" }),
      loadCollection(locale, { categorySlugs: ["mugs"], limit: 8 }),
      loadCollection(locale, {
        categorySlugs: ["self-care", "gifts"],
        limit: 8,
      }),
      loadCollection(locale, { limit: 12, page: 2 }),
    ]);

  return (
    <main id="main">
      <HomeHero />

      <ContentContainer>
        <Suspense
          fallback={<CategoryStripSkeleton loadingLabel={t("strip.loading")} />}
        >
          <LoadedCategoryStrip />
        </Suspense>
        <OfferEditorial />
        <CategoryMosaic />
        <CollectionSection
          id="featured"
          eyebrow={t("featured.eyebrow")}
          title={t("featured.title")}
          description={t("featured.description")}
          products={featured.products}
          error={featured.error}
        />

        <CategoryPair />
        <CollectionSection
          id="decor"
          eyebrow={t("decor.eyebrow")}
          title={t("decor.title")}
          description={t("decor.description")}
          products={decor.products}
          error={decor.error}
          variant="rail"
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

        <CollectionSection
          id="most-loved"
          eyebrow={t("mostLoved.eyebrow")}
          title={t("mostLoved.title")}
          description={t("mostLoved.description")}
          products={popular.products}
          error={popular.error}
          variant="compact"
        />

        <MugsFeature locale={locale} />
        <OfferSpotlight />
        <CollectionSection
          id="mugs"
          eyebrow={t("mugs.eyebrow")}
          title={t("mugs.title")}
          description={t("mugs.description")}
          products={mugs.products}
          error={mugs.error}
          variant="rail"
        />

        <GiftingFeature />
        <CollectionSection
          id="self-care"
          eyebrow={t("selfCare.eyebrow")}
          title={t("selfCare.title")}
          description={t("selfCare.description")}
          products={rituals.products}
          error={rituals.error}
        />

        <OurStorySection />

        <CollectionSection
          id="new-arrivals"
          eyebrow={t("newArrivals.eyebrow")}
          title={t("newArrivals.title")}
          description={t("newArrivals.description")}
          products={newArrivals.products}
          error={newArrivals.error}
        />

        <StorefrontValues />
      </ContentContainer>
    </main>
  );
}
