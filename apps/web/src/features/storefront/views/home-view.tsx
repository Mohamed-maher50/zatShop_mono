import { ContentContainer } from "@/components";
import { getStorefrontCategoryPage } from "@/features/categories/server";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { CategoryStrip } from "../components/category-strip";
import { CategoryStripSkeleton } from "../components/category-strip-skeleton";
import { HomeHero } from "../components/home-hero";
import { LazyHomeSection } from "../components/lazy-home-section";
import { CollectionSection } from "../server";

async function LoadedCategoryStrip() {
  const { categories } = await getStorefrontCategoryPage(1);

  return <CategoryStrip categories={categories} />;
}

export async function HomeView() {
  const t = await getTranslations("homePage");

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
          id="featured"
          title={t("featured.title")}
          description={t("featured.description")}
          query={{ limit: 8, page: 1 }}
        />

        <CollectionSection
          id="most-loved"
          title={t("mostLoved.title")}
          description={t("mostLoved.description")}
          query={{ limit: 6, sort: "-ratingsQuantity" }}
          variant="compact"
        />

        <CollectionSection
          id="new-arrivals"
          title={t("newArrivals.title")}
          description={t("newArrivals.description")}
          query={{ limit: 12, page: 2 }}
        />

        <CollectionSection
          id="home-tools"
          title={t("homeTools.title")}
          description={t("homeTools.description")}
          query={{ categorySlug: "home-tools", limit: 8 }}
        />
        <CollectionSection
          id="beauty-products"
          title={t("beautyProducts.title")}
          description={t("beautyProducts.description")}
          query={{ categorySlug: "beauty-products", limit: 8 }}
          variant="rail"
        />
        <CollectionSection
          id="cleaning-supplies"
          title={t("cleaningSupplies.title")}
          description={t("cleaningSupplies.description")}
          query={{ categorySlug: "cleaning-supplies", limit: 8 }}
        />
        <CollectionSection
          id="antiques"
          title={t("antiques.title")}
          description={t("antiques.description")}
          query={{ categorySlug: "antiques", limit: 8 }}
          variant="rail"
        />
        <CollectionSection
          id="electrical-appliances"
          title={t("electricalAppliances.title")}
          description={t("electricalAppliances.description")}
          query={{ categorySlug: "electrical-appliances", limit: 8 }}
        />
        <CollectionSection
          id="accessories"
          title={t("accessories.title")}
          description={t("accessories.description")}
          query={{ categorySlug: "accessories", limit: 8 }}
          variant="rail"
        />
        <CollectionSection
          id="toys"
          title={t("toys.title")}
          description={t("toys.description")}
          query={{ categorySlug: "toys", limit: 8 }}
        />

        <LazyHomeSection kind="values" />
      </ContentContainer>
    </main>
  );
}
