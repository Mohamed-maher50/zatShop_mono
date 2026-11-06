import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

import { Category } from "@/features/categories/types/category.types";
import { cn } from "@/lib/utils";
import { getLocale, getTranslations } from "next-intl/server";
import { CategoryStripCard } from "./category-strip-card";

export async function CategoryStrip({
  categories,
}: {
  categories: readonly Category[];
}) {
  const t = await getTranslations("homePage");

  const locale = await getLocale();

  return (
    <section
      aria-labelledby="browse-again-title"
      className="my-10 border-y bg-background px-5 py-8 sm:px-9"
    >
      <h2
        id="browse-again-title"
        className="mb-6 text-center text-base font-semibold tracking-tight sm:text-lg"
      >
        {t("strip.title")}
      </h2>
      {
        <Carousel
          aria-label={t("strip.title")}
          opts={{ align: "start", direction: locale === "ar" ? "rtl" : "ltr" }}
          className="mx-8 sm:mx-10"
        >
          <CarouselContent
            className={cn(
              "-ml-0",
              categories.length <= 3 && "justify-center",
              categories.length <= 5 && "sm:justify-center",
              categories.length <= 8 && "lg:justify-center",
            )}
          >
            {categories.map((category) => (
              <CarouselItem
                key={category._id}
                className="basis-1/3 pl-0 sm:basis-1/5 lg:basis-1/8"
              >
                <CategoryStripCard
                  category={category}
                  locale={locale}
                  name={category.name}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious
            aria-label={t("strip.previous")}
            className="-left-9 size-8 rounded-none border-0 bg-transparent shadow-none disabled:invisible rtl:-right-9 rtl:left-auto rtl:[&_svg]:rotate-180 sm:-left-10 sm:rtl:-right-10"
          />
          <CarouselNext
            aria-label={t("strip.next")}
            className="-right-9 size-8 rounded-none border-0 bg-transparent shadow-none disabled:invisible rtl:-left-9 rtl:right-auto rtl:[&_svg]:rotate-180 sm:-right-10 sm:rtl:-left-10"
          />
        </Carousel>
      }
    </section>
  );
}
