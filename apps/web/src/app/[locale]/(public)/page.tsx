import { Container } from "@/components/Container";
import HeroSection from "@/components/HeroSection";
import SectionHeader from "@/components/SectionHeader";
import {
  HOME_BRANDS_QUERY,
  HOME_MOST_RATING_PRODUCT_QUERY,
  HOME_MOST_SOLD_PRODUCT_QUERY,
  HOME_NEWEST_PRODUCT_QUERY,
} from "@/constants/queryStrings";
import { Categories, CategoryCarousel } from "@/features/categories";
import { BrandCarousel, Brands } from "@/features/brands";
import {
  HomeProductCard,
  MoreProducts,
  Products,
  ProductsGrid,
} from "@/features/products";

export default async function Page() {
  const [
    brandsResponse,
    categoriesResponse,
    mostSoldResponse,
    mostRatingResponse,
    newestResponse,
  ] = await Promise.all([
    Brands.findMany(HOME_BRANDS_QUERY, {
      adapter: "fetch",
      fetchOptions: { cache: "no-store" },
    }),
    Categories.findMany("?limit=50", {
      adapter: "fetch",
      fetchOptions: { cache: "no-store" },
    }),
    Products.findMany(HOME_MOST_SOLD_PRODUCT_QUERY),
    Products.findMany(HOME_MOST_RATING_PRODUCT_QUERY),
    Products.findMany(HOME_NEWEST_PRODUCT_QUERY),
  ] as const);

  const productSections = [
    {
      description: "اكتشف منتجاتنا الأكثر مبيعًا، والتي اختارها عملاؤنا بعناية",
      products: mostSoldResponse.data.data,
      query: HOME_MOST_SOLD_PRODUCT_QUERY,
      title: "الأكثر مبيعًا",
    },
    {
      description:
        "استكشف أحدث المنتجات التي وصلت حديثًا لمجموعتنا، واختر من بين أحدث الصيحات والجودة المضمونة",
      products: newestResponse.data.data,
      query: HOME_NEWEST_PRODUCT_QUERY,
      title: "أحدث ما وصل",
    },
    {
      description:
        "اكتشف منتجاتنا التي حصلت على أعلى تقييمات من عملائنا، لضمان الجودة والرضا التام",
      products: mostRatingResponse.data.data,
      query: HOME_MOST_RATING_PRODUCT_QUERY,
      title: "الأعلى تقييماً",
    },
  ];

  return (
    <main className="min-h-screen bg">
      <HeroSection />
      <Container>
        <div className="flex flex-col gap-40">
          {productSections.map((section) => (
            <section key={section.title}>
              <SectionHeader
                title={section.title}
                description={section.description}
              />
              <ProductsGrid>
                {section.products.map((product) => (
                  <HomeProductCard key={product._id} product={product} />
                ))}
                <MoreProducts initialPage={2} query={section.query} />
              </ProductsGrid>
            </section>
          ))}
          <section>
            <div className="mb-12 space-y-4 text-center md:mb-16">
              <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
                علاماتنا التجارية
              </p>
              <h2 className="text-3xl font-light text-foreground text-balance md:text-4xl">
                تسوق حسب الماركة
              </h2>
            </div>
            <BrandCarousel brands={brandsResponse.data.data} />
          </section>
          <section>
            <div className="mb-12 space-y-4 text-center md:mb-16">
              <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
                مجموعاتنا
              </p>
              <h2 className="text-3xl font-light text-foreground text-balance md:text-4xl">
                تسوق حسب الفئة
              </h2>
            </div>
            <CategoryCarousel
              categories={categoriesResponse.data.data}
              showNavigation
            />
          </section>
        </div>
      </Container>
    </main>
  );
}
