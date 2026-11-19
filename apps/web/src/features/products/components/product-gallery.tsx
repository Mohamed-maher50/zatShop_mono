"use client";

import Image from "next/image";
import { useState } from "react";

import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  title: string;
  images: readonly { url: string; alt?: string | null }[];
}

export function ProductGallery({ title, images }: ProductGalleryProps) {
  const [selected, setSelected] = useState(0);
  const active = images[selected] ?? images[0];

  if (!active) return null;

  return (
    <div className="min-w-0">
      <div className="relative aspect-[1/1.05] overflow-hidden bg-product-bg dark:bg-muted sm:aspect-square">
        <Image
          src={active.url}
          alt={active.alt || title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-contain p-8 sm:p-14"
        />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`${title} — ${index + 1}`}
              aria-pressed={selected === index}
              className={cn(
                "relative size-20 shrink-0 border bg-product-bg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:bg-muted",
                selected === index
                  ? "border-foreground"
                  : "border-transparent hover:border-muted-foreground",
              )}
            >
              <Image
                src={image.url}
                alt={image.alt || title}
                fill
                sizes="80px"
                className="object-contain p-2"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
