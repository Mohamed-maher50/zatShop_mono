import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Link } from "@/lib/navigation";

import { categoryScenes } from "../data/home-products";

export function OfferSpotlight() {
  const t = useTranslations("homePage.offers.spotlight");

  return (
    <section
      aria-labelledby="home-offer-spotlight-title"
      className="py-10 sm:py-16"
    >
      <div className="grid overflow-hidden bg-foreground text-background md:grid-cols-[1fr_0.8fr]">
        <div className="flex flex-col items-start justify-center px-7 py-12 sm:px-12 md:py-16">
          <p className="mb-6 border-b border-background/50 pb-2 text-[10px] uppercase tracking-[0.22em] text-background/80">
            {t("eyebrow")}
          </p>
          <h2
            id="home-offer-spotlight-title"
            className="max-w-md text-3xl font-medium leading-tight tracking-[-0.04em] sm:text-5xl"
          >
            {t("title")}
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-7 text-background/75">
            {t("description")}
          </p>
          <Link
            href="/categories/gifts"
            className="mt-8 inline-flex items-center gap-3 border border-background px-5 py-3 text-xs font-medium transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background"
          >
            {t("explore")}{" "}
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <div className="relative min-h-[270px] md:min-h-[430px]">
          <Image
            src={categoryScenes.gifting}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 45vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
