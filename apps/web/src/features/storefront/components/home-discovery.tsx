import {
  ArrowUpRight,
  HeartHandshake,
  PackageCheck,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  CategoryMosaic,
  CategoryPair,
  CategoryStrip,
  MugsFeature,
} from "./category-discovery";
import { CategoryProductSection } from "./category-product-section";
import { CollectionSection } from "./collection-section";
import {
  categoryScenes,
  homeCategorySections,
  homeProducts,
} from "../data/home-products";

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
    <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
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

      <section
        id="gifting"
        aria-labelledby="ritual-category-title"
        className="my-8 grid scroll-mt-36 overflow-hidden border md:grid-cols-[0.8fr_1.2fr]"
      >
        <div className="flex flex-col justify-center bg-muted px-8 py-12 sm:px-12">
          <p className="mb-5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Give a moment, not just a thing
          </p>
          <h2
            id="ritual-category-title"
            className="text-4xl font-medium leading-tight tracking-[-0.05em]"
          >
            A little care.
            <br />A lot of <span className="font-serif italic">meaning.</span>
          </h2>
          <p className="mt-5 max-w-xs text-sm leading-7 text-muted-foreground">
            Discover self-care rituals and thoughtful sets for them. Or a
            well-deserved moment for you.
          </p>
          <Button
            asChild
            variant="link"
            className="mt-7 h-auto w-fit gap-3 px-0 text-xs"
          >
            <a href="#self-care">
              Explore gifts & rituals <ArrowUpRight className="size-4" />
            </a>
          </Button>
        </div>
        <div className="grid grid-cols-2">
          <div className="relative min-h-72 sm:min-h-96">
            <Image
              src={categoryScenes.selfCare}
              alt="A complete self-care ritual with oils, creams and natural ingredients"
              fill
              sizes="(max-width: 768px) 50vw, 400px"
              className="object-cover grayscale"
            />
          </div>
          <div className="relative min-h-72 sm:min-h-96">
            <Image
              src={categoryScenes.gifting}
              alt="A coordinated ceramic collection arranged with linen as a thoughtful home gift"
              fill
              sizes="(max-width: 768px) 50vw, 400px"
              className="object-cover grayscale"
            />
          </div>
        </div>
      </section>
      <CollectionSection
        id="self-care"
        eyebrow="The feel-good edit / 05"
        title="Rituals to keep. Gifts to give."
        description="Explore discovery sets, complete rituals, and beautifully considered gift boxes."
        products={rituals}
      />

      <section
        id="our-story"
        className="my-8 flex scroll-mt-36 flex-col items-start justify-between gap-8 border-y py-12 md:flex-row md:items-end"
      >
        <div>
          <p className="mb-4 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            The zat. point of view
          </p>
          <h2 className="text-3xl font-medium tracking-[-0.045em] sm:text-4xl">
            Many good things.
            <br />
            One considered collection.
          </h2>
        </div>
        <div className="max-w-sm">
          <p className="text-sm leading-7 text-muted-foreground">
            Different styles, different rituals, the same attention to detail.
            Explore until you find the things that feel like you.
          </p>
          <Button
            asChild
            variant="link"
            className="mt-5 h-auto gap-3 px-0 text-xs"
          >
            <Link href={`/${locale}/about`}>
              Our story <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>

      <CollectionSection
        id="new-arrivals"
        eyebrow="Keep discovering / 06"
        title="More for your everyday."
        description="There’s always another size, another detail, another favourite to discover."
        products={homeProducts.slice(12, 24)}
      />

      <section
        aria-label="Our values"
        className="mb-16 grid gap-7 border-y py-9 sm:grid-cols-3 sm:gap-10"
      >
        {[
          {
            icon: PackageCheck,
            title: "Care in every detail",
            text: "Thoughtfully selected. Beautifully presented.",
          },
          {
            icon: HeartHandshake,
            title: "A little more personal",
            text: "Objects to keep. Gestures to remember.",
          },
          {
            icon: Sparkles,
            title: "Less, chosen better",
            text: "Everyday favourites with lasting character.",
          },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-start gap-4">
            <Icon className="mt-1 size-5 shrink-0" strokeWidth={1.25} />
            <div>
              <h3 className="text-xs font-medium">{title}</h3>
              <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                {text}
              </p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
