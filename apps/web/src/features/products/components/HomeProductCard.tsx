"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { WithWishlistButton } from "@/features/wishlist";
import { arabicNumber } from "@/lib/arabicNumber";
import type { Product } from "@/types";
import { Star, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const HomeProductCard = ({ product }: { product: Product }) => (
  <Card
    className="group relative h-full isolate overflow-hidden max-sm:py-0 my-0! gap-0! border border-border/50 bg-card/50 transition-all duration-300 hover:border-border hover:bg-card hover:shadow-sm"
    style={{ borderRadius: 0 }}
  >
    <div className="relative overflow-hidden bg-secondary/30">
      <div className="relative w-full h-56 md:h-64 lg:h-72">
        <div className="absolute z-20 bottom-4 right-4">
          <WithWishlistButton productId={product._id} />
        </div>
        <Image
          fill
          src={product.imageCover.url || "/image.png"}
          alt={product.title}
          placeholder="blur"
          blurDataURL="/image.png"
          sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {product.stock === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <Badge variant="destructive">غير متوفر</Badge>
          </div>
        )}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.priceAfterDiscount !== undefined && (
            <Badge className="bg-primary text-primary-foreground">خصم</Badge>
          )}
          {product.isFreeShipping && (
            <Badge className="bg-secondary text-secondary-foreground">
              <Truck size={12} /> Free
            </Badge>
          )}
        </div>
      </div>
    </div>
    <CardContent className="flex flex-col md:gap-3 sm:gap-3 p-2.5 sm:p-4">
      <h3 className="font-semibold text-foreground line-clamp-2 text-xs sm:text-sm leading-tight">
        {product.title}
      </h3>
      <div className="flex items-baseline gap-2">
        <span className="text-sm sm:text-base font-bold text-foreground">
          {arabicNumber(product.priceAfterDiscount ?? product.price, "price")}
        </span>
        {product.priceAfterDiscount !== undefined && (
          <span className="text-xs text-muted-foreground line-through">
            {arabicNumber(product.price, "price")}
          </span>
        )}
      </div>
      {product.ratingsAverage && (
        <div className="flex items-center gap-1 text-xs">
          <Star size={14} className="fill-amber-400 text-amber-400" />
          <span>{product.ratingsAverage.toFixed(1)}</span>
          <span className="text-muted-foreground">
            ({product.ratingsQuantity.toLocaleString()})
          </span>
        </div>
      )}
      <Link
        href={`/products/${product._id}/${product.slug}`}
        className="w-full mt-auto"
      >
        <Button variant="outline" size="sm" className="w-full mt-2">
          عرض المنتج
        </Button>
      </Link>
    </CardContent>
  </Card>
);

export default HomeProductCard;
