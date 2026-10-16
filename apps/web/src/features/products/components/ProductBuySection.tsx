import { Button } from "@/components/ui/button";
import ProductCarousel from "./ProductCarousel";
import type { Product } from "@/types";
import { Facebook, Instagram, X } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import ProductInfo from "./ProductInfo";
import ProductSelector from "./ProductSelector";

const ProductBuySection = ({ product }: { product: Product }) => (
  <div className="md:flex grid mt-12 gap-10 md:gap-16">
    <ProductCarousel images={product.images.map((image) => image.url)} />
    <div className="flex-1 gap-3 flex flex-col">
      <ProductInfo product={product} />
      <ProductSelector product={product} />
      <span>مشاركة المنتج:</span>
      <div className="flex items-center">
        <Button variant="ghost" size="lg">
          <HugeiconsIcon icon={Facebook} size={19} />
        </Button>
        <Button variant="ghost">
          <HugeiconsIcon icon={Instagram} size={19} />
        </Button>
        <Button variant="ghost">
          <HugeiconsIcon icon={X} size={19} />
        </Button>
      </div>
    </div>
  </div>
);

export default ProductBuySection;
