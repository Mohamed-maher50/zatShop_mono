# House Mount — shadcn/ui Theme

**Design:** Botanical minimal luxury for antiques, prints, and curated home objects.

**Light palette:** Forest Green `#244B39`, Deep Pine `#20382D`, Sage `#9EB6A2`, Soft Mint `#E6EFE5`, Warm Ivory `#F8F9F5`, White `#FFFFFF`.

**Fonts:** Arabic **IBM Plex Sans Arabic** / English **Manrope** (Google Fonts, embedded using CSS `@import`).

## Setup (Tailwind CSS v4 + shadcn/ui)

1. Rename `house-mount-globals.css` to `globals.css` and place it at `app/globals.css` (Next.js), or replace your app's existing global Tailwind CSS file. If you already have your own `globals.css`, merge the theme rather than duplicating Tailwind imports.
2. Ensure `tailwindcss` and `tw-animate-css` are available in your project. If not, install `tw-animate-css` using `npm install tw-animate-css`.
3. Import the CSS in your top-level app entry (`app/layout.tsx` or `src/main.tsx`).
4. shadcn's `components.json` should use `"cssVariables": true`.
5. For right-to-left Arabic layout, set `<html lang="ar" dir="rtl">`. Use `lang="en"` or `dir="ltr"` on English subsections as appropriate.
6. Add/remove `.dark` on the root `<html>` element to switch themes. Dark mode is styled but not toggled by this stylesheet.

**Compatibility:** This file targets **Tailwind CSS v4** with shadcn/ui's `@theme inline` syntax. It is not the Tailwind v3 HSL-only format.

## Font utilities

Use `font-arabic` or `font-english` where you want to explicitly select a font. The default `font-sans` supports both scripts.

```tsx
<h1 className="font-arabic text-3xl font-semibold">تفاصيل بسيطة، تعيش معاك</h1>
<p className="font-english text-sm tracking-[0.16em] uppercase">HOUSE MOUNT</p>
```

**Next.js optimization (optional):** Instead of the CSS Google Fonts `@import`, use `next/font/google` in `app/layout.tsx` so the fonts are hosted by your app. Remove the Google Fonts `@import` from the CSS if you use this alternative.

```tsx
import { IBM_Plex_Sans_Arabic, Manrope } from "next/font/google";
import "./globals.css";

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-arabic",
  display: "swap",
});
const english = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${arabic.variable} ${english.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
```

When using `next/font`, also change the three `@theme inline` font tokens in `globals.css` to:

```css
--font-sans: var(--font-manrope), var(--font-ibm-plex-arabic), sans-serif;
--font-arabic: var(--font-ibm-plex-arabic), sans-serif;
--font-english: var(--font-manrope), sans-serif;
```

And change the `html[lang="ar"] body` / `html[lang="en"] body` font-family declarations to use those same CSS variables (or remove those two rules and rely on font-sans fallback).

## Usage with shadcn/ui components

```tsx
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function HouseMountSample() {
  return (
    <main className="min-h-screen bg-background px-6 py-12 text-foreground">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-english text-xl font-bold tracking-[0.14em]">
          HOUSE MOUNT
        </h1>
        <Button>تسوق الآن</Button>
      </div>
      <div className="mt-10 max-w-[300px]">
        <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-product-image">
          {/* Add your product image here */}
          <Badge className="absolute right-3 top-3 rounded-sm border-0 bg-sale px-2 py-1 text-[11px] text-sale-foreground hover:bg-sale">
            خصم 15%
          </Badge>
        </div>
        <div className="mt-3 space-y-1">
          <h2 className="font-arabic text-sm font-medium">لوحة فنية نباتية</h2>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-price">420 ج.م</span>
            <span className="text-xs text-old-price line-through">495 ج.م</span>
          </div>
        </div>
      </div>
    </main>
  );
}
```

## Semantic tokens

Core: `background`, `foreground`, `card`, `card-foreground`, `popover`, `popover-foreground`, `primary`, `primary-foreground`, `secondary`, `secondary-foreground`, `muted`, `muted-foreground`, `accent`, `accent-foreground`, `destructive`, `border`, `input`, `ring`.

Also included: `chart-1` through `chart-5`; full `sidebar-*` theme; `radius-*` scale; House Mount `brand-forest`, `brand-sage`, `brand-ivory`, `product-image`, `sale`, `sale-foreground`, `price`, `old-price`, `success`, `success-foreground`, `warning`, `warning-foreground`.

These are available in Tailwind v4 via classes such as `bg-background`, `text-foreground`, `bg-sale`, `text-sale-foreground`, `text-price`, `bg-product-image`, and `font-arabic`.

**Visual rule:** Keep cards borderless, badges low contrast, and reserve Forest Green for prices, selected states, and CTA buttons. Images should dominate the product grid.

Sources: https://ui.shadcn.com/docs/theming and https://ui.shadcn.com/docs/tailwind-v4 .
