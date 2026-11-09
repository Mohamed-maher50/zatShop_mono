import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Link } from "@/lib/navigation";

const decorImage =
  "https://images.unsplash.com/photo-1762755795472-420013c843c3?auto=format&fit=crop&w=1200&q=85";
const homeImage =
  "https://images.unsplash.com/photo-1707197724059-d175c1091bb2?auto=format&fit=crop&w=1200&q=85";

export function OfferEditorial() {
  const t = useTranslations("homePage.offers");

  return (
    <section aria-label={t("eyebrow")} className="pb-8 pt-10 sm:pb-12 sm:pt-14">
      <div className="grid gap-4 md:grid-cols-2 md:gap-5">
        <Link
          href="/categories/decor"
          className="group relative isolate flex min-h-[300px] items-center overflow-hidden rounded-[18px] bg-[#eeeae2] px-7 py-8 text-[#302820] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 sm:px-10"
        >
          <div className="absolute inset-y-0 inset-e-0 w-[60%]">
            <Image
              src={decorImage}
              alt=""
              fill
              sizes="(max-width: 768px) 60vw, 30vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#eeeae2] from-[32%] via-[#eeeae2]/95 via-[45%] to-transparent rtl:bg-gradient-to-l" />
          <div className="relative max-w-[15rem]">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8c5b3b]">
              {t("decor.label")}
            </p>
            <h2 className="font-serif text-[clamp(2rem,3vw,3rem)] leading-[1.08] tracking-[-0.04em]">
              {t("decor.title")}
            </h2>
            <p className="mt-3 max-w-[15rem] text-sm leading-6 text-[#655c53]">
              {t("decor.description")}
            </p>
            <span className="mt-5 inline-flex min-h-9 items-center gap-2 border-b border-[#8c5b3b] text-xs font-semibold text-[#794b2f]">
              {t("explore")}
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 rtl:-scale-x-100"
              />
            </span>
          </div>
        </Link>

        <Link
          href="/categories/mugs"
          className="group relative isolate flex min-h-[300px] items-end overflow-hidden rounded-[18px] bg-[#554b41] p-7 text-white outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 sm:p-10"
        >
          <Image
            src={homeImage}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <div className="relative max-w-sm">
            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-white/85">
              {t("mugs.label")}
            </p>
            <h2 className="font-serif text-[clamp(2rem,3vw,3rem)] leading-[1.08] tracking-[-0.04em]">
              {t("mugs.title")}
            </h2>
            <p className="mt-2 text-sm leading-6 text-white/85">
              {t("mugs.description")}
            </p>
            <span className="mt-4 inline-flex min-h-9 items-center gap-2 border-b border-white/80 text-xs font-semibold">
              {t("explore")}
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 rtl:-scale-x-100"
              />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
