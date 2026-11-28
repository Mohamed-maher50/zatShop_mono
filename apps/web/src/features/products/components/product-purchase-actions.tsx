"use client";

import { Check, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useCart } from "@/features/cart";
import { useWishlist } from "@/features/wishlist";
import { cn } from "@/lib/utils";

interface ProductPurchaseActionsProps {
  id: string;
  title: string;
  imageSrc: string;
  price: number;
  stock: number;
}

export function ProductPurchaseActions({
  id,
  title,
  imageSrc,
  price,
  stock,
}: ProductPurchaseActionsProps) {
  const t = useTranslations("productDetails");
  const cart = useCart();
  const {
    isAuthenticated,
    isLoading,
    isMutating,
    isFavorite: hasFavorite,
    toggleProduct,
  } = useWishlist();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const inCart = cart.items.find((item) => item.id === id)?.quantity ?? 0;
  const maxQuantity = Math.min(Math.max(0, Math.min(stock, 99) - inCart), 10);
  const selectedQuantity = Math.min(quantity, maxQuantity);
  const isFavorite = hasFavorite(id);

  async function addToCart() {
    if (selectedQuantity === 0) return;
    const saved = await cart.addItem(
      { id, name: title, imageSrc, price },
      selectedQuantity,
    );
    if (saved) setAdded(true);
  }

  return (
    <div className="space-y-4">
      {maxQuantity > 0 && (
        <div className="flex items-center justify-between border-y py-4">
          <span className="text-xs text-muted-foreground">{t("quantity")}</span>
          <div className="flex items-center gap-4">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={selectedQuantity <= 1}
              onClick={() => {
                setQuantity(selectedQuantity - 1);
                setAdded(false);
              }}
              aria-label={t("decreaseQuantity")}
              className="rounded-none"
            >
              <Minus className="size-4" />
            </Button>
            <span className="min-w-4 text-center text-sm tabular-nums">
              {selectedQuantity}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={selectedQuantity >= maxQuantity}
              onClick={() => {
                setQuantity(selectedQuantity + 1);
                setAdded(false);
              }}
              aria-label={t("increaseQuantity")}
              className="rounded-none"
            >
              <Plus className="size-4" />
            </Button>
          </div>
        </div>
      )}
      <div className="flex gap-3">
        <Button
          type="button"
          onClick={() => {
            void addToCart();
          }}
          disabled={maxQuantity === 0 || !cart.ready || cart.isSaving}
          className="h-12 flex-1 rounded-none text-xs uppercase tracking-[0.15em]"
        >
          {added ? (
            <Check className="size-4" />
          ) : (
            <ShoppingBag className="size-4" />
          )}
          {stock <= 0
            ? t("outOfStock")
            : maxQuantity === 0
              ? t("maxInBag")
              : added
                ? t("addedToBag")
                : t("addToBag")}
        </Button>
        {isAuthenticated && (
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            onClick={() => toggleProduct(id)}
            disabled={isLoading || isMutating}
            aria-label={t(isFavorite ? "removeFavorite" : "saveFavorite")}
            aria-pressed={isFavorite}
            className="size-12 rounded-none"
          >
            <Heart className={cn("size-4", isFavorite && "fill-current")} />
          </Button>
        )}
      </div>
      <span className="sr-only" role="status">
        {added ? t("addedAnnouncement", { title }) : ""}
      </span>
    </div>
  );
}
