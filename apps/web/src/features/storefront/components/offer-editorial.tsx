import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";

import { Link } from "@/lib/navigation";

import { categoryScenes } from "../data/home-products";

export function OfferEditorial() {
  const t = useTranslations("homePage.offers");
  const offers = [
    {
      href: "/categories/decor",
      image: categoryScenes.decor,
      label: t("decor.label"),
      title: t("decor.title"),
      description: t("decor.description"),
    },
    {
      href: "/categories/mugs",
      image: categoryScenes.mugs,
      label: t("mugs.label"),
      title: t("mugs.title"),
      description: t("mugs.description"),
    },
  ];

  return (
    <section
      aria-labelledby="home-offers-title"
      className="pb-10 pt-14 sm:pt-20"
    >
      <div className="mb-8 flex flex-col gap-5 border-t border-border pt-7 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
            {t("eyebrow")}
          </p>
          <h2
            id="home-offers-title"
            className="max-w-xl text-3xl font-medium leading-tight tracking-[-0.045em] sm:text-5xl"
          >
            {t("title")}
          </h2>
        </div>
        <p className="max-w-xs text-sm leading-6 text-muted-foreground">
          {t("description")}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-[1.15fr_0.85fr] md:gap-5">
        {offers.map((offer, index) => (
          <Link
            key={offer.href}
            href={offer.href}
            className="group relative flex min-h-[390px] flex-col justify-between overflow-hidden bg-muted p-6 text-white outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 sm:min-h-[460px] sm:p-9"
          >
            <Image
              src={offer.image}
              alt=""
              fill
              sizes={
                index === 0
                  ? "(max-width: 768px) 100vw, 58vw"
                  : "(max-width: 768px) 100vw, 42vw"
              }
              className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/20" />
            <div className="relative flex items-start justify-between gap-4">
              <span className="border border-white/70 bg-black/20 px-3 py-2 text-[10px] font-medium tracking-wide backdrop-blur-sm">
                {offer.label}
              </span>
              <span dir="ltr" className="text-xs tabular-nums text-white/80">
                0{index + 1} / 02
              </span>
            </div>
            <div className="relative flex items-end justify-between gap-5">
              <div className="max-w-sm">
                <h3 className="text-3xl font-medium leading-tight tracking-[-0.04em] sm:text-4xl">
                  {offer.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-white/85">
                  {offer.description}
                </p>
                <span className="mt-6 inline-flex items-center gap-2 border-b border-white/70 pb-1 text-xs font-medium">
                  {t("explore")}{" "}
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
