import { ContentContainer } from "@/components";
import { getStorefrontCategoryPage } from "@/features/categories/server";
import {
  getCollectionProducts,
  type CollectionProductsQuery,
} from "@/features/products/server";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { CategoryMosaic } from "../components/category-mosaic";
import { CategoryPair } from "../components/category-pair";
import { CategoryStrip } from "../components/category-strip";
import { CategoryStripSkeleton } from "../components/category-strip-skeleton";
import { CollectionSection } from "../components/collection-section";
import { GiftingFeature } from "../components/gifting-feature";
import { HomeHero } from "../components/home-hero";
import { MugsFeature } from "../components/mugs-feature";
import { OfferEditorial } from "../components/offer-editorial";
import { OfferSpotlight } from "../components/offer-spotlight";
import { OurStorySection } from "../components/our-story-section";
import { StorefrontValues } from "../components/storefront-values";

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

export async function HomeView() {
  const locale = await getLocale();
  const t = await getTranslations("homePage");
  const [newArrivals, mostReviewed, giftsAndSelfCare] = await Promise.all([
    loadCollection(locale, { limit: 4, sort: "-createdAt" }),
    loadCollection(locale, { limit: 4, sort: "-ratingsQuantity" }),
    loadCollection(locale, {
      categorySlugs: ["gifts", "self-care"],
      limit: 4,
    }),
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
        <CollectionSection
          id="new-arrivals"
          eyebrow={t("newArrivals.eyebrow")}
          title={t("newArrivals.title")}
          description={t("newArrivals.description")}
          products={newArrivals.products}
          error={newArrivals.error}
        />

        <OfferEditorial />
        <CategoryMosaic />
        <CategoryPair />
        <CollectionSection
          id="most-loved"
          eyebrow={t("mostLoved.eyebrow")}
          title={t("mostLoved.title")}
          description={t("mostLoved.description")}
          products={mostReviewed.products.filter(
            (product) => product.reviewCount > 0,
          )}
          error={mostReviewed.error}
        />

        <MugsFeature />
        <OfferSpotlight />
        <GiftingFeature />
        <CollectionSection
          id="self-care"
          eyebrow={t("selfCare.eyebrow")}
          title={t("selfCare.title")}
          description={t("selfCare.description")}
          products={giftsAndSelfCare.products}
          error={giftsAndSelfCare.error}
        />

        <OurStorySection />

        <StorefrontValues />
      </ContentContainer>
    </main>
  );
}
