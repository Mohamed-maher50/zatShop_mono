"use client";

import { Check, Heart, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCart } from "@/features/cart";
import { useShopping } from "@/features/shopping";
import { Link } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { ProductRating } from "./product-rating";

interface ProductCardProps {
  id?: string;
  href?: string;
  imageSrc: string;
  imageAlt?: string;
  name: string;
  price: string;
  amount?: number;
  rating: number;
  reviewCount?: number;
  badge?: string;
  className?: string;
  layout?: "default" | "compact";
  favoriteState?: {
    isFavorite: boolean;
    onToggle: () => void;
    disabled?: boolean;
  };
}

export function ProductCard({
  id,
  href,
  imageSrc,
  imageAlt,
  name,
  price,
  amount,
  rating,
  reviewCount,
  badge,
  className,
  layout = "default",
  favoriteState,
}: ProductCardProps) {
  const t = useTranslations("productCard");
  const { favorites, toggleFavorite } = useShopping();
  const favoriteId = id ?? name;
  const isFavourite =
    favoriteState?.isFavorite ?? favorites.includes(favoriteId);
  const [added, setAdded] = useState(false);
  const cart = useCart();
  function addToCart() {
    const numericPrice = amount ?? Number(price.replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(numericPrice) || numericPrice < 0) return;
    cart?.addItem({ id: id ?? name, name, imageSrc, price: numericPrice });
    setAdded(true);
  }

  const productImage = (
    <Image
      src={imageSrc}
      alt={imageAlt ?? name}
      fill
      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
      className={cn(
        "object-contain p-6 transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none sm:p-9",
        layout === "compact" && "p-3 sm:p-4",
      )}
    />
  );

  return (
    <Card
      className={cn(
        "group gap-0 overflow-hidden rounded-none border-0 bg-transparent py-0 shadow-none",
        layout === "default" && "h-full",
        layout === "compact" && "flex-row items-center gap-4 border-b pb-5",
        className,
      )}
    >
      <div
        className={cn(
          "relative aspect-[1/1.12] overflow-hidden bg-product-bg dark:bg-muted",
          layout === "compact" && "aspect-square w-28 shrink-0 sm:w-32",
        )}
      >
        {href ? (
          <Link
            href={href}
            aria-label={name}
            className="absolute inset-0 block"
          >
            {productImage}
          </Link>
        ) : (
          productImage
        )}
        {badge && layout !== "compact" && (
          <Badge
            variant="secondary"
            className="absolute start-3 top-3 rounded-none bg-background px-2.5 py-1 text-[9px] font-medium uppercase tracking-widest sm:start-4 sm:top-4"
          >
            {badge}
          </Badge>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t(isFavourite ? "removeFavorite" : "saveFavorite", {
            name,
          })}
          aria-pressed={isFavourite}
          onClick={() =>
            favoriteState
              ? favoriteState.onToggle()
              : toggleFavorite(favoriteId)
          }
          disabled={favoriteState?.disabled}
          className="absolute end-2 top-2 z-10 rounded-full bg-background/70 sm:end-3 sm:top-3"
        >
          <Heart className={cn("size-3.5", isFavourite && "fill-current")} />
        </Button>
      </div>
      <div
        className={cn(
          "min-w-0 pt-4",
          layout === "default" && "flex flex-1 flex-col",
          layout === "compact" && "flex-1 pt-0",
        )}
      >
        <h3 className="text-sm font-medium leading-relaxed sm:text-base">
          {href ? (
            <Link
              href={href}
              className="hover:underline focus-visible:underline"
            >
              {name}
            </Link>
          ) : (
            name
          )}
        </h3>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium sm:text-sm">{price}</p>
          <ProductRating
            rating={rating}
            reviewCount={reviewCount}
            ariaLabel={t("rating", { rating, count: reviewCount ?? 0 })}
          />
        </div>
        <div className={cn("pt-4", layout === "default" && "mt-auto")}>
          <Button
            onClick={addToCart}
            variant="outline"
            className="h-10 w-full rounded-none border-border bg-transparent text-xs hover:bg-primary hover:text-primary-foreground"
            aria-label={t("addToBagLabel", { name })}
          >
            <ShoppingBag className="size-3.5" />
            {t("addToBag")}
            {added && <Check className="size-3.5" />}
          </Button>
          <span className="sr-only" role="status">
            {added ? t("addedToBag", { name }) : ""}
          </span>
        </div>
      </div>
    </Card>
  );
}
