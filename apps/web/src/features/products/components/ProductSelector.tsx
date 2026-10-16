"use client";

import { addCartItemAction } from "@/app/[locale]/(public)/actions/cart";
import { Button } from "@/components/ui/button";
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group";
import { LikeButton, WithLike } from "@/features/wishlist";
import type { Product } from "@/types";
import { MinusIcon, PlusIcon } from "lucide-react";
import { useSession } from "next-auth/react";
import { redirect, useParams, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

const ProductLikeButton = WithLike(LikeButton);

const ProductSelector = ({ product }: { product: Product }) => {
  const [quantity, setQuantity] = useState(1);
  const [isRequiredLogin, setIsRequiredLogin] = useState(false);
  const { productId, slug } = useParams();
  const searchParams = useSearchParams();
  const queryParams = searchParams.toString() ? `?${searchParams}` : "";
  const { status } = useSession({
    required: isRequiredLogin,
    onUnauthenticated() {
      redirect(
        `/auth/signin?callbackUrl=/products/${productId}/${slug}${queryParams}`,
      );
    },
  });
  const isOutOfStock = product.stock < 1;

  const addItem = () => {
    const request = addCartItemAction({ productId: product._id, quantity });
    toast.promise(request, {
      loading: "تتم الإضافة",
      success: "تمت الإضافة",
      error: "حصلت مشكلة",
    });
  };

  return (
    <div className="flex gap-2.5 items-center">
      <ButtonGroup dir="ltr">
        <Button
          disabled={quantity <= 1 || status === "loading"}
          onClick={() => setQuantity((current) => Math.max(1, current - 1))}
          size="lg"
          variant="outline"
        >
          <MinusIcon />
        </Button>
        <ButtonGroupText className="min-w-12 justify-center">
          {quantity}
        </ButtonGroupText>
        <Button
          disabled={isOutOfStock || quantity >= product.stock}
          onClick={() => setQuantity((current) => current + 1)}
          size="lg"
          variant="outline"
        >
          <PlusIcon />
        </Button>
      </ButtonGroup>
      <Button
        className="grow"
        disabled={status === "loading" || isOutOfStock}
        onClick={() => {
          if (status === "unauthenticated") setIsRequiredLogin(true);
          else addItem();
        }}
        size="lg"
      >
        اضافة للعربة
      </Button>
      <ProductLikeButton size="lg" productId={productId as string} />
    </div>
  );
};

export default ProductSelector;
