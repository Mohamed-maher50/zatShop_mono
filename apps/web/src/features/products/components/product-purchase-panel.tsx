"use client";

import { Check, Heart, Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useCart } from "@/features/cart";
import { useShopping } from "@/features/shopping";
import { cn } from "@/lib/utils";

interface ProductPurchasePanelProps {
  id: string;
  title: string;
  imageSrc: string;
  amount: number;
  formattedPrice: string;
  stock: number;
}

export function ProductPurchasePanel({
  id,
  title,
  imageSrc,
  amount,
  formattedPrice,
  stock,
}: ProductPurchasePanelProps) {
  const t = useTranslations("productDetail");
  const cart = useCart();
  const { favorites, toggleFavorite } = useShopping();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const isFavorite = favorites.includes(id);
  const unavailable = stock < 1;

  function addToCart() {
    if (unavailable) return;
    cart.addItem({ id, name: title, imageSrc, price: amount });
    if (quantity > 1) cart.changeQuantity(id, quantity - 1);
    setAdded(true);
  }

  return (
    <div className="mt-8 space-y-6 border-t pt-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs font-medium">{t("quantity")}</p>
        <div className="flex h-11 items-center border">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-full rounded-none"
            onClick={() => setQuantity((current) => Math.max(1, current - 1))}
            disabled={quantity === 1 || unavailable}
            aria-label={t("decreaseQuantity")}
          >
            <Minus className="size-3.5" />
          </Button>
          <span className="min-w-10 text-center text-xs" aria-live="polite">
            {quantity}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-full rounded-none"
            onClick={() =>
              setQuantity((current) =>
                Math.min(Math.min(stock, 99), current + 1),
              )
            }
            disabled={quantity >= stock || unavailable}
            aria-label={t("increaseQuantity")}
          >
            <Plus className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          type="button"
          className="h-12 flex-1 justify-between rounded-none px-5"
          onClick={addToCart}
          disabled={unavailable}
        >
          <span>{unavailable ? t("outOfStock") : t("addToBag")}</span>
          <span>{formattedPrice}</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-12 shrink-0 rounded-none"
          onClick={() => toggleFavorite(id)}
          aria-label={t(isFavorite ? "removeFavorite" : "saveFavorite", {
            name: title,
          })}
          aria-pressed={isFavorite}
        >
          <Heart className={cn("size-4", isFavorite && "fill-current")} />
        </Button>
      </div>

      <p className="sr-only" role="status">
        {added ? t("added", { name: title, quantity }) : ""}
      </p>
      {added && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Check className="size-3.5" />
          {t("added", { name: title, quantity })}
        </p>
      )}
    </div>
  );
}
