import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function StorefrontFooter({ locale }: { locale: string }) {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-[1360px] px-5 pb-6 pt-14 sm:px-8 lg:px-12">
        <div className="grid gap-10 pb-12 sm:grid-cols-[2fr_1fr_1fr] lg:gap-24">
          <div>
            <Link
              href={`/${locale}`}
              className="text-5xl font-semibold tracking-[-0.1em]"
              aria-label="Back to Zat home"
            >
              zat.
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-7 text-primary-foreground/60">
              Everyday objects.
              <br />
              Thoughtful gifts. A little more you.
            </p>
          </div>
          <div>
            <h2 className="mb-5 text-[10px] uppercase tracking-[0.2em] text-primary-foreground/50">
              Explore
            </h2>
            <div className="flex flex-col items-start gap-3 text-xs">
              <Link
                href={`/${locale}/categories/decor`}
                className="hover:underline"
              >
                Decor
              </Link>
              <Link
                href={`/${locale}/categories/antique`}
                className="hover:underline"
              >
                Antique
              </Link>
              <Link
                href={`/${locale}/categories/mugs`}
                className="hover:underline"
              >
                Mugs
              </Link>
              <Link href={`/${locale}/products`} className="hover:underline">
                The collection
              </Link>
              <Link
                href={`/${locale}/products?sort=rating`}
                className="hover:underline"
              >
                Most loved
              </Link>
              <Link
                href={`/${locale}/#new-arrivals`}
                className="hover:underline"
              >
                New arrivals
              </Link>
              <Link
                href={`/${locale}/categories/gifts`}
                className="hover:underline"
              >
                Thoughtful gifts
              </Link>
            </div>
          </div>
          <div>
            <h2 className="mb-5 text-[10px] uppercase tracking-[0.2em] text-primary-foreground/50">
              A little closer
            </h2>
            <div className="flex flex-col items-start gap-3 text-xs">
              <Link href={`/${locale}/about`} className="hover:underline">
                Our story
              </Link>
              <Link href={`/${locale}/contact`} className="hover:underline">
                Get in touch
              </Link>
              <Link href={`/${locale}/profile`} className="hover:underline">
                Your profile
              </Link>
              <Link href={`/${locale}/favorites`} className="hover:underline">
                Your favorites
              </Link>
              <Link href={`/${locale}/checkout`} className="hover:underline">
                Checkout
              </Link>
              <a
                href="#top"
                className="mt-2 flex items-center gap-2 text-primary-foreground/60"
              >
                Back to top <ArrowUpRight className="size-3" />
              </a>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-primary-foreground/15 pt-6 text-[10px] text-primary-foreground/50">
          <p>© {new Date().getFullYear()} zat. All things considered.</p>
          <p>Made for the everyday. Chosen with intention.</p>
          <span>EGP · Egypt</span>
        </div>
      </div>
    </footer>
  );
}
