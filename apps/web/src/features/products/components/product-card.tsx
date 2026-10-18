"use client";

import { Check, Eye, Heart, ShoppingBag, Star } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCart } from "@/features/cart";
import { useShopping } from "@/features/shopping";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  id?: string;
  imageSrc: string;
  imageAlt?: string;
  name: string;
  price: string;
  amount?: number;
  rating: number;
  reviewCount?: number;
  category?: string;
  badge?: string;
  className?: string;
  layout?: "default" | "compact";
}

export function ProductCard({
  id,
  imageSrc,
  imageAlt,
  name,
  price,
  amount,
  rating,
  reviewCount,
  category,
  badge,
  className,
  layout = "default",
}: ProductCardProps) {
  const { favorites, toggleFavorite } = useShopping();
  const favoriteId = id ?? name;
  const isFavourite = favorites.includes(favoriteId);
  const [added, setAdded] = useState(false);
  const cart = useCart();
  const filledStars = Math.min(5, Math.max(0, Math.round(rating)));
  function addToCart() {
    const numericPrice = amount ?? Number(price.replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) return;
    cart?.addItem({ id: id ?? name, name, imageSrc, price: numericPrice });
    setAdded(true);
  }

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
          aria-label={`${isFavourite ? "Remove" : "Save"} ${name} ${isFavourite ? "from" : "to"} favourites`}
          aria-pressed={isFavourite}
          onClick={() => toggleFavorite(favoriteId)}
          className="absolute end-2 top-2 rounded-full bg-background/70 sm:end-3 sm:top-3"
        >
          <Heart className={cn("size-3.5", isFavourite && "fill-current")} />
        </Button>
        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="secondary"
              className={cn(
                "absolute inset-x-3 bottom-3 rounded-none bg-background/95 text-xs opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100",
                layout === "compact" && "hidden",
              )}
            >
              <Eye className="size-3.5" />
              Quick view
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl">
            <div className="relative aspect-square bg-product-bg dark:bg-muted">
              <Image
                src={imageSrc}
                alt={imageAlt ?? name}
                fill
                sizes="500px"
                className="object-contain p-12"
              />
            </div>
            <DialogHeader>
              <DialogTitle>{name}</DialogTitle>
              <DialogDescription>
                {category ?? "Everyday essentials"} · {price} · Rated {rating}/5
              </DialogDescription>
            </DialogHeader>
            <Button onClick={addToCart}>
              <ShoppingBag />
              Add to bag — {price}
            </Button>
          </DialogContent>
        </Dialog>
      </div>
      <div
        className={cn(
          "min-w-0 pt-4",
          layout === "default" && "flex flex-1 flex-col",
          layout === "compact" && "flex-1 pt-0",
        )}
      >
        {category && (
          <p className="mb-1 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {category}
          </p>
        )}
        <h3 className="text-sm font-medium leading-relaxed sm:text-base">
          {name}
        </h3>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium sm:text-sm">{price}</p>
          <div
            role="img"
            aria-label={`${rating} out of 5 stars${reviewCount === undefined ? "" : `, ${reviewCount} reviews`}`}
            className="flex items-center gap-0.5 text-foreground"
          >
            {Array.from({ length: 5 }, (_, index) => (
              <Star
                key={index}
                aria-hidden="true"
                className={cn(
                  "size-2.5 sm:size-3",
                  index < filledStars
                    ? "fill-current"
                    : "text-muted-foreground",
                )}
              />
            ))}
            {reviewCount !== undefined && (
              <span className="ms-1 text-[10px] text-muted-foreground">
                ({reviewCount})
              </span>
            )}
          </div>
        </div>
        <div className={cn("pt-4", layout === "default" && "mt-auto")}>
          <Button
            onClick={addToCart}
            variant="outline"
            className="h-10 w-full rounded-none border-border bg-transparent text-xs hover:bg-primary hover:text-primary-foreground"
            aria-label={`Add ${name} to shopping bag`}
          >
            <ShoppingBag className="size-3.5" />
            Add to bag{added && <Check className="size-3.5" />}
          </Button>
          <span className="sr-only" role="status">
            {added ? `${name} added to your bag` : ""}
          </span>
        </div>
      </div>
    </Card>
  );
}
