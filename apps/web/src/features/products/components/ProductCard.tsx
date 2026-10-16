"use client";

import type { Product } from "@/types";
import { Minus, Plus } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { Button } from "@/components/ui/button";

interface ProductCardProps {
  disabled?: boolean;
  onAddToCart?: (product: Product, quantity: number) => void;
  product: Product;
}

export function ProductCard({
  product,
  onAddToCart,
  disabled = false,
}: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(product.imageCover.url);
  const inStock = product.stock > 0;

  return (
    <div className="group flex h-full w-full flex-col overflow-hidden border border-border bg-card transition-all hover:border-foreground/30">
      <div className="relative aspect-square overflow-hidden bg-secondary">
        <Image
          src={selectedImage || "/placeholder.svg"}
          alt={product.title}
          fill
          className="object-cover"
        />
        {!inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-foreground/10">
            <span className="text-sm font-semibold">Out of Stock</span>
          </div>
        )}
        {product.images.length > 1 && (
          <div className="absolute bottom-4 left-4 right-4 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
            {product.images.map((image) => (
              <button
                key={image.url}
                onClick={() => setSelectedImage(image.url)}
                className="size-10 overflow-hidden border border-border"
              >
                <Image
                  src={image.url}
                  alt={image.alt || product.title}
                  width={40}
                  height={40}
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <div>
          <h3 className="text-sm font-medium">{product.title}</h3>
          <p className="mt-1 text-sm font-semibold">
            ${product.priceAfterDiscount ?? product.price}
          </p>
        </div>
        <div className="mt-auto flex gap-2 border-t border-border pt-3">
          <div className="flex items-center border border-border">
            <button
              onClick={() => setQuantity((current) => Math.max(1, current - 1))}
              disabled={quantity === 1}
              className="p-1"
            >
              <Minus size={16} />
            </button>
            <span className="w-8 text-center text-sm">{quantity}</span>
            <button
              onClick={() => setQuantity((current) => current + 1)}
              disabled={!inStock}
              className="p-1"
            >
              <Plus size={16} />
            </button>
          </div>
          <Button
            size="xs"
            onClick={() => onAddToCart?.(product, quantity)}
            disabled={!inStock || disabled}
            className="flex-1"
          >
            اضافة للسلة
          </Button>
        </div>
      </div>
    </div>
  );
}
