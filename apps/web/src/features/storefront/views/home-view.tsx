import { ContentContainer } from "@/components";
import { getStorefrontCategoryPage } from "@/features/categories/server";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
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

async function LoadedCategoryStrip() {
  const { categories } = await getStorefrontCategoryPage(1);

  return <CategoryStrip categories={categories} />;
}

export async function HomeView() {
  const t = await getTranslations("homePage");
  const antique = homeProducts.filter(
    (product) => product.category === "Antique",
  );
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
          query={{ limit: 8 }}
        />

        <CategoryPair />
        <CollectionSection
          id="decor"
          eyebrow={t("decor.eyebrow")}
          title={t("decor.title")}
          description={t("decor.description")}
          query={{ categorySlug: "decor", limit: 8 }}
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
          query={{ limit: 6, sort: "-ratingsQuantity" }}
          variant="compact"
        />

        <MugsFeature />
        <OfferSpotlight />
        <CollectionSection
          id="mugs"
          eyebrow={t("mugs.eyebrow")}
          title={t("mugs.title")}
          description={t("mugs.description")}
          query={{ categorySlug: "mugs", limit: 8 }}
          variant="rail"
        />

        <GiftingFeature />
        <CollectionSection
          id="self-care"
          eyebrow={t("selfCare.eyebrow")}
          title={t("selfCare.title")}
          description={t("selfCare.description")}
          query={{ categorySlug: "self-care", limit: 8 }}
        />
        <CollectionSection
          id="gifts"
          eyebrow={t("gifts.eyebrow")}
          title={t("gifts.title")}
          description={t("gifts.description")}
          query={{ categorySlug: "gifts", limit: 8 }}
          variant="rail"
        />

        <OurStorySection />

        <CollectionSection
          id="new-arrivals"
          eyebrow={t("newArrivals.eyebrow")}
          title={t("newArrivals.title")}
          description={t("newArrivals.description")}
          query={{ limit: 12, page: 2 }}
        />

        <StorefrontValues />
      </ContentContainer>
    </main>
  );
}
