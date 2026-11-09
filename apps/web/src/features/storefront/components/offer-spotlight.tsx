import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Link } from "@/lib/navigation";

const giftImage =
  "https://images.unsplash.com/photo-1625552185129-ce83004d37b1?auto=format&fit=crop&w=1600&q=85";

export function OfferSpotlight() {
  const t = useTranslations("homePage.offers.spotlight");

  return (
    <section
      aria-labelledby="home-offer-spotlight-title"
      className="py-10 sm:py-14"
    >
      <div className="relative isolate min-h-[430px] overflow-hidden rounded-[22px] bg-[#f5eee5] sm:min-h-[360px] lg:min-h-[390px]">
        <div className="absolute inset-0 sm:inset-s-1/2">
          <Image
            src={giftImage}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, 55vw"
            className="object-cover object-center"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#f5eee5] via-[#f5eee5]/95 to-[#f5eee5]/10 sm:bg-gradient-to-r sm:from-[#f5eee5] sm:from-[35%] sm:via-[#f5eee5]/95 sm:via-[48%] sm:to-transparent rtl:sm:bg-gradient-to-l" />

        <div className="relative flex min-h-[430px] flex-col items-start justify-end px-7 pb-9 pt-10 text-[#30251e] sm:min-h-[360px] sm:w-[58%] sm:justify-center sm:px-12 sm:py-12 lg:min-h-[390px] lg:px-16">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8f5a36]">
            {t("eyebrow")}
          </p>
          <h2
            id="home-offer-spotlight-title"
            className="max-w-[15ch] font-serif text-[clamp(2.5rem,4.6vw,4.5rem)] leading-[1.06] tracking-[-0.045em]"
          >
            {t("title")}
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-6 text-[#665548]">
            {t("description")}
          </p>
          <Link
            href="/categories/gifts"
            className="mt-6 inline-flex min-h-11 items-center gap-3 rounded-md bg-[#9b5c32] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#794626] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#794626]"
          >
            {t("explore")}
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 rtl:-scale-x-100"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
