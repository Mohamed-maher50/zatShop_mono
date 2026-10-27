"use client";

import { Eye, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface ProductQuickViewProps {
  imageSrc: string;
  imageAlt: string;
  name: string;
  category?: string;
  price: string;
  rating: number;
  compact?: boolean;
  onAddToCart: () => void;
}

export function ProductQuickView({
  imageSrc,
  imageAlt,
  name,
  category,
  price,
  rating,
  compact = false,
  onAddToCart,
}: ProductQuickViewProps) {
  const t = useTranslations("productCard");

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="secondary"
          className={cn(
            "absolute inset-x-3 bottom-3 rounded-none bg-background/95 text-xs opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100",
            compact && "hidden",
          )}
        >
          <Eye className="size-3.5" />
          {t("quickView")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <div className="relative aspect-square bg-product-bg dark:bg-muted">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="500px"
            className="object-contain p-12"
          />
        </div>
        <DialogHeader>
          <DialogTitle>{name}</DialogTitle>
          <DialogDescription>
            {t("quickViewDescription", {
              category: category ?? t("everydayEssentials"),
              price,
              rating,
            })}
          </DialogDescription>
        </DialogHeader>
        <Button onClick={onAddToCart}>
          <ShoppingBag />
          {t("addToBagWithPrice", { price })}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
