import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Link } from "@/lib/navigation";

const mugsImage =
  "https://images.unsplash.com/photo-1555118367-c83011609b9a?auto=format&fit=crop&w=1400&q=85";

export function MugsFeature() {
  const t = useTranslations("homePage.mugsFeature");

  return (
    <section aria-labelledby="mugs-feature-title" className="my-10 sm:my-14">
      <div className="relative isolate min-h-[350px] overflow-hidden rounded-[18px] bg-[#f3f2ef] sm:min-h-[310px]">
        <div className="absolute inset-0 sm:inset-s-[44%]">
          <Image
            src={mugsImage}
            alt={t("imageAlt")}
            fill
            sizes="(max-width: 640px) 100vw, 58vw"
            className="object-cover object-center"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#f3f2ef] via-[#f3f2ef]/90 to-[#f3f2ef]/5 sm:bg-gradient-to-r sm:from-[#f3f2ef] sm:from-[35%] sm:via-[#f3f2ef]/90 sm:via-[51%] sm:to-transparent rtl:sm:bg-gradient-to-l" />
        <div className="relative flex min-h-[350px] flex-col items-start justify-end px-7 py-8 text-[#302d29] sm:min-h-[310px] sm:w-[55%] sm:justify-center sm:px-12 lg:px-16">
          <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.15em] text-[#827567]">
            {t("eyebrow")}
          </p>
          <h2
            id="mugs-feature-title"
            className="max-w-[13ch] font-serif text-[clamp(2.2rem,3.6vw,3.8rem)] leading-[1.07] tracking-[-0.04em]"
          >
            {t("titleStart")} {t("titleMiddle")} {t("titleEmphasis")}
          </h2>
          <p className="mt-3 max-w-xs text-sm leading-6 text-[#69645d]">
            {t("description")}
          </p>
          <Link
            href="/categories/mugs"
            className="mt-5 inline-flex min-h-10 items-center gap-2 border-b border-[#49423c] text-xs font-semibold transition-colors hover:text-[#9b5c32] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#49423c]"
          >
            {t("link")}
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
