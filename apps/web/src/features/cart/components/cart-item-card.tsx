"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { CartItem } from "../schemas/cart.schema";
import { cn } from "@/lib/utils";

interface CartItemCardProps {
  item: CartItem;
  onChangeQuantity: (id: string, delta: number) => void | Promise<boolean>;
  disabled?: boolean;
  variant?: "drawer" | "summary";
}

export function CartItemCard({
  item,
  onChangeQuantity,
  disabled = false,
  variant = "drawer",
}: CartItemCardProps) {
  const t = useTranslations("cart");

  return (
    <div
      className={cn(
        "flex gap-4 border-b",
        variant === "drawer" ? "py-5" : "pb-5",
      )}
    >
      <div
        className={cn(
          "relative size-20 shrink-0",
          variant === "drawer" ? "bg-muted" : "bg-product-bg",
        )}
      >
        <Image
          src={item.imageSrc}
          alt={item.name}
          fill
          sizes="80px"
          className="object-contain p-2"
        />
      </div>
      <div
        className={cn("min-w-0 flex-1", variant === "drawer" && "space-y-2")}
      >
        <p
          className={cn(
            "font-medium",
            variant === "drawer" ? "text-sm" : "text-xs leading-5",
          )}
        >
          {item.name}
        </p>
        <p
          className={cn(
            "text-muted-foreground",
            variant === "drawer" ? "text-sm" : "mt-1 text-xs",
          )}
        >
          EGP{" "}
          {(variant === "drawer"
            ? item.price
            : item.price * item.quantity
          ).toLocaleString("en-US")}
        </p>
        <div
          className={cn(
            "flex items-center gap-3",
            variant === "summary" && "mt-3",
          )}
        >
          <Button
            type="button"
            variant="outline"
            size="icon-xs"
            aria-label={t("decreaseQuantity", { name: item.name })}
            disabled={disabled}
            onClick={() => {
              void onChangeQuantity(item.id, -1);
            }}
          >
            <Minus />
          </Button>
          <span className={variant === "drawer" ? "text-sm" : "text-xs"}>
            {item.quantity}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon-xs"
            aria-label={t("increaseQuantity", { name: item.name })}
            disabled={disabled || item.quantity >= 99}
            onClick={() => {
              void onChangeQuantity(item.id, 1);
            }}
          >
            <Plus />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="ms-auto"
            aria-label={t("remove", { name: item.name })}
            disabled={disabled}
            onClick={() => {
              void onChangeQuantity(item.id, -item.quantity);
            }}
          >
            <Trash2 />
          </Button>
        </div>
      </div>
    </div>
  );
}
