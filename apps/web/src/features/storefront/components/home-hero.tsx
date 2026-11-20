"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { ContentContainer } from "@/components";
import { Link } from "@/lib/navigation";

const heroSlides = [
  {
    id: "homeTools",
    href: "/search?category=home-tools",
    image: "/categories/home-tools.png",
  },
  {
    id: "toys",
    href: "/search?category=toys",
    image: "/categories/toys.png",
  },
] as const;

export function HomeHero() {
  const t = useTranslations("home");
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = heroSlides[activeIndex];

  function showSlide(direction: -1 | 1) {
    setActiveIndex(
      (index) => (index + direction + heroSlides.length) % heroSlides.length,
    );
  }

  return (
    <ContentContainer
      as="section"
      aria-label={t("heroLabel")}
      className="pt-5 sm:pt-8"
    >
      <div className="relative grid min-h-[690px] overflow-hidden border-b border-border bg-background lg:min-h-[640px] lg:grid-cols-[0.48fr_0.52fr]">
        <div className="relative z-10 flex flex-col justify-center px-2 pb-5 pt-6 sm:px-5 lg:py-16">
          <p className="mb-5 text-[10px] font-medium uppercase tracking-[0.24em] text-muted-foreground lg:mb-7">
            {t("eyebrow")}
          </p>
          <h1 className="max-w-2xl text-[clamp(3rem,11vw,6.8rem)] leading-[0.99] tracking-[-0.07em] text-foreground lg:text-[clamp(3.7rem,7vw,6.8rem)]">
            <span className="block font-light">
              {t(`heroSlides.${activeSlide.id}.titleLead`)}
            </span>
            <span className="block font-bold">
              {t(`heroSlides.${activeSlide.id}.titleStrong`)}
            </span>
          </h1>
          <div className="mt-6 h-1 w-44 bg-foreground sm:w-60 lg:mt-9" />
          <p className="mt-6 max-w-sm text-base leading-7 text-muted-foreground sm:text-lg lg:mt-8">
            {t(`heroSlides.${activeSlide.id}.description`)}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-9 gap-y-4 lg:mt-9 lg:gap-y-6">
            <Link
              href={activeSlide.href}
              className="group inline-flex items-center gap-4 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
            >
              <span className="flex size-14 items-center justify-center bg-foreground text-background transition-transform group-hover:translate-x-1 motion-reduce:transition-none rtl:group-hover:-translate-x-1">
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-5 rtl:-scale-x-100"
                />
              </span>
              {t("shopCollection")}
            </Link>
            <Link
              href="/about"
              className="group inline-flex items-center gap-3 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
            >
              {t("meetZat")}
              <span className="flex size-14 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors group-hover:border-foreground group-hover:text-foreground">
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 rtl:-scale-x-100"
                />
              </span>
            </Link>
          </div>
        </div>

        <div className="relative min-h-[360px] sm:min-h-[450px] lg:min-h-full">
          <div className="absolute inset-y-[12%] end-[-13%] w-[88%] rounded-full bg-muted" />
          <Image
            key={activeSlide.image}
            src={activeSlide.image}
            alt={t(`heroSlides.${activeSlide.id}.imageAlt`)}
            fill
            priority={activeIndex === 0}
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-contain object-center drop-shadow-2xl"
          />
          <div className="absolute bottom-3 end-2 flex items-end gap-6 sm:bottom-7 sm:end-5">
            <span
              dir="ltr"
              className="font-serif text-7xl leading-none tracking-[-0.08em] text-muted-foreground/40 sm:text-8xl"
            >
              0{activeIndex + 1}
            </span>
            <div className="mb-1 flex overflow-hidden rounded-full border border-foreground/50 bg-background/85">
              <button
                type="button"
                onClick={() => showSlide(-1)}
                aria-label={t("previousSlide")}
                className="flex size-10 items-center justify-center border-e border-foreground/50 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                <ArrowLeft
                  aria-hidden="true"
                  className="size-4 rtl:rotate-180"
                />
              </button>
              <button
                type="button"
                onClick={() => showSlide(1)}
                aria-label={t("nextSlide")}
                className="flex size-10 items-center justify-center transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 rtl:rotate-180"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 py-5 text-[10px] uppercase tracking-[0.13em] text-muted-foreground">
        <span>{t("curatedWithCare")}</span>
        <span className="hidden sm:inline">{t("designedForLife")}</span>
        <a
          href="#categories"
          className="flex items-center gap-2 hover:text-foreground"
        >
          {t("takeALook")} <ArrowDown aria-hidden="true" className="size-3" />
        </a>
      </div>
    </ContentContainer>
  );
}
