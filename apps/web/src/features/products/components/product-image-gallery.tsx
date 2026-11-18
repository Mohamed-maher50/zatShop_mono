"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  useDirection,
} from "@/components/ui";
import { cn } from "@/lib/utils";

interface ProductGalleryImage {
  alt: string;
  url: string;
}

interface ProductImageGalleryProps {
  images: ProductGalleryImage[];
  productTitle: string;
}

export function ProductImageGallery({
  images,
  productTitle,
}: ProductImageGalleryProps) {
  const t = useTranslations("productDetail");
  const direction = useDirection();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const activeImage = images[activeIndex];
  const PreviousIcon = direction === "rtl" ? ChevronRight : ChevronLeft;
  const NextIcon = direction === "rtl" ? ChevronLeft : ChevronRight;

  if (!activeImage) return null;

  const selectImage = (index: number) => {
    setActiveIndex(index);
  };

  const showPreviousImage = () => {
    setActiveIndex((currentIndex) => Math.max(0, currentIndex - 1));
  };

  const showNextImage = () => {
    setActiveIndex((currentIndex) =>
      Math.min(images.length - 1, currentIndex + 1),
    );
  };

  return (
    <Dialog open={isGalleryOpen} onOpenChange={setIsGalleryOpen}>
      <div className="grid gap-3 lg:grid-cols-[5.5rem_minmax(0,1fr)]">
        {images.length > 1 && (
          <div className="order-2 flex gap-2 overflow-x-auto pb-1 lg:order-1 lg:max-h-[min(72vh,46rem)] lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:pe-1">
            {images.map((image, index) => (
              <GalleryThumbnail
                key={`${image.url}-${index}`}
                image={image}
                index={index}
                isActive={index === activeIndex}
                label={t("selectImage", {
                  current: index + 1,
                  total: images.length,
                })}
                onSelect={selectImage}
              />
            ))}
          </div>
        )}

        <div
          className={cn(
            "relative order-1 min-w-0 overflow-hidden bg-product-bg lg:order-2",
            "aspect-[4/5] sm:aspect-square lg:aspect-auto lg:h-[min(72vh,46rem)]",
            images.length === 1 && "lg:col-span-2",
          )}
        >
          <Image
            key={activeImage.url}
            src={activeImage.url}
            alt={activeImage.alt}
            fill
            loading={activeIndex === 0 ? "eager" : "lazy"}
            sizes="(max-width: 1024px) 100vw, 56vw"
            className="object-contain p-6 sm:p-10 lg:p-12"
          />

          <div className="absolute start-4 top-4 rounded-full bg-background/90 px-3 py-1.5 text-xs font-medium shadow-sm backdrop-blur-sm">
            {t("imagePosition", {
              current: activeIndex + 1,
              total: images.length,
            })}
          </div>

          <Button
            type="button"
            variant="secondary"
            className="absolute bottom-4 end-4 rounded-full bg-background/95 px-4 shadow-sm backdrop-blur-sm hover:bg-background"
            onClick={() => setIsGalleryOpen(true)}
          >
            <Images aria-hidden="true" />
            {t("viewAllImages", { count: images.length })}
          </Button>
        </div>
      </div>

      <DialogContent className="h-[calc(100dvh-1rem)] max-w-[calc(100%-1rem)] grid-rows-[auto_minmax(0,1fr)_auto] gap-4 overflow-hidden rounded-none border-0 p-4 shadow-2xl sm:p-6 lg:h-[calc(100dvh-3rem)] lg:max-w-[calc(100%-3rem)] lg:p-8">
        <div className="pe-10">
          <DialogTitle className="text-base font-medium">
            {t("galleryTitle", { name: productTitle })}
          </DialogTitle>
          <DialogDescription className="mt-1">
            {t("imagePosition", {
              current: activeIndex + 1,
              total: images.length,
            })}
          </DialogDescription>
        </div>

        <div className="relative min-h-0 overflow-hidden bg-product-bg">
          <Image
            key={`dialog-${activeImage.url}`}
            src={activeImage.url}
            alt={activeImage.alt}
            fill
            sizes="95vw"
            className="object-contain p-5 sm:p-10"
          />

          {images.length > 1 && (
            <>
              <Button
                type="button"
                variant="secondary"
                size="icon-lg"
                className="absolute start-3 top-1/2 -translate-y-1/2 rounded-full bg-background/95 shadow-md hover:bg-background sm:start-5"
                disabled={activeIndex === 0}
                aria-label={t("previousImage")}
                onClick={showPreviousImage}
              >
                <PreviousIcon aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="icon-lg"
                className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full bg-background/95 shadow-md hover:bg-background sm:end-5"
                disabled={activeIndex === images.length - 1}
                aria-label={t("nextImage")}
                onClick={showNextImage}
              >
                <NextIcon aria-hidden="true" />
              </Button>
            </>
          )}
        </div>

        {images.length > 1 && (
          <div className="flex justify-center gap-2 overflow-x-auto py-1">
            {images.map((image, index) => (
              <GalleryThumbnail
                key={`dialog-${image.url}-${index}`}
                image={image}
                index={index}
                isActive={index === activeIndex}
                label={t("selectImage", {
                  current: index + 1,
                  total: images.length,
                })}
                onSelect={selectImage}
              />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

interface GalleryThumbnailProps {
  image: ProductGalleryImage;
  index: number;
  isActive: boolean;
  label: string;
  onSelect: (index: number) => void;
}

function GalleryThumbnail({
  image,
  index,
  isActive,
  label,
  onSelect,
}: GalleryThumbnailProps) {
  return (
    <button
      type="button"
      className={cn(
        "relative size-20 shrink-0 overflow-hidden border bg-product-bg transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:size-auto lg:aspect-square lg:w-full",
        isActive
          ? "border-foreground"
          : "border-transparent hover:border-muted-foreground/50",
      )}
      aria-label={label}
      aria-pressed={isActive}
      onClick={() => onSelect(index)}
    >
      <Image
        src={image.url}
        alt=""
        fill
        sizes="88px"
        className="object-contain p-2"
      />
    </button>
  );
}
