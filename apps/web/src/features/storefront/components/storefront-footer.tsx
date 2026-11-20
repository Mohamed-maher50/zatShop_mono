import { ArrowUpRight } from "lucide-react";
import { Link } from "@/lib/navigation";
import { useTranslations } from "next-intl";
import { ContentContainer, Paragraph } from "@/components";

export function StorefrontFooter() {
  const t = useTranslations("footer");
  return (
    <footer className="bg-primary text-primary-foreground">
      <ContentContainer className="pb-6 pt-14">
        <div className="grid gap-10 pb-12 sm:grid-cols-[2fr_1fr_1fr] lg:gap-24">
          <div>
            <Link
              href="/"
              className="text-5xl font-semibold tracking-[-0.1em]"
              aria-label={t("homeLabel")}
            >
              zat.
            </Link>
            <Paragraph className="mt-5 max-w-xs text-primary-foreground/60">
              {t("descriptionStart")}
              <br />
              {t("descriptionEnd")}
            </Paragraph>
          </div>
          <div>
            <h2 className="mb-5 text-[10px] uppercase tracking-[0.2em] text-primary-foreground/50">
              {t("explore")}
            </h2>
            <div className="flex flex-col items-start gap-3 text-xs">
              <Link
                href="/search?category=home-tools"
                className="hover:underline"
              >
                {t("homeTools")}
              </Link>
              <Link
                href="/search?category=beauty-products"
                className="hover:underline"
              >
                {t("beautyProducts")}
              </Link>
              <Link
                href="/search?category=cleaning-supplies"
                className="hover:underline"
              >
                {t("cleaningSupplies")}
              </Link>
              <Link
                href="/search?category=antiques"
                className="hover:underline"
              >
                {t("antiques")}
              </Link>
              <Link
                href="/search?category=electrical-appliances"
                className="hover:underline"
              >
                {t("electricalAppliances")}
              </Link>
              <Link
                href="/search?category=accessories"
                className="hover:underline"
              >
                {t("accessories")}
              </Link>
              <Link href="/search?category=toys" className="hover:underline">
                {t("toys")}
              </Link>
            </div>
          </div>
          <div>
            <h2 className="mb-5 text-[10px] uppercase tracking-[0.2em] text-primary-foreground/50">
              {t("closer")}
            </h2>
            <div className="flex flex-col items-start gap-3 text-xs">
              <Link href="/about" className="hover:underline">
                {t("ourStory")}
              </Link>
              <Link href="/contact" className="hover:underline">
                {t("contact")}
              </Link>
              <Link href="/profile" className="hover:underline">
                {t("profile")}
              </Link>
              <Link href="/favorites" className="hover:underline">
                {t("favorites")}
              </Link>
              <Link href="/checkout" className="hover:underline">
                {t("checkout")}
              </Link>
              <a
                href="#top"
                className="mt-2 flex items-center gap-2 text-primary-foreground/60"
              >
                {t("backToTop")} <ArrowUpRight className="size-3" />
              </a>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-primary-foreground/15 pt-6 text-[10px] text-primary-foreground/50">
          <p>{t("copyright", { year: new Date().getFullYear() })}</p>
          <p>{t("tagline")}</p>
          <span>{t("country")}</span>
        </div>
      </ContentContainer>
    </footer>
  );
}
