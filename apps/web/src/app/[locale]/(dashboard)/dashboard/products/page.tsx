"use client";

import { ProductCard } from "@/features/products";
import { useTranslations } from "next-intl";

export default function ProductsPage() {
  const t = useTranslations("products");
  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground text-balance">
              {t("products")}
            </h1>
            <p className="text-muted-foreground mt-2 text-sm md:text-base">
              {t("subtitle")}
            </p>
          </div>
        </div>
      </div>

      <ProductCard
        id="sculpture-vase-2"
        imageSrc="/home/products/vase.png"
        name="Sculpture ceramic vase"
        price="EGP 650"
        rating={5}
        reviewCount={12}
      />
    </div>
  );
}
