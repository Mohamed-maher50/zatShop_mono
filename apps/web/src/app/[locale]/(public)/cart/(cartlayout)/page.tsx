import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";

import Image from "next/image";
import { cart, DeleteProductCart } from "@/features/cart";
import { arabicNumber } from "@/lib/arabicNumber";
import { QuantityInput } from "@/features/products";
import { Fragment } from "react/jsx-runtime";
import { CartResponse } from "@/types/carts";
import EmptyCartMessage from "@/components/EmptyCartMessage";
import { getServerSession } from "next-auth";
import { NextAuthOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

const CartPage = async () => {
  const session = await getServerSession(NextAuthOptions);
  if (!session) {
    redirect(`/auth/signin?callbackUrl=/cart`);
  }
  let cartItems: CartResponse | null = null;
  try {
    const cartRes = await cart.get("", {
      adapter: "fetch",
      fetchOptions: { cache: "no-store" },
    });
    cartItems = cartRes.data;
  } catch (error) {
    console.error("Unable to load the cart.", error);
  }

  if (!cartItems || cartItems.numOfCartItems == 0) return <EmptyCartMessage />;
  return (
    <div className="space-y-4">
      <div className="flex items-center  font-semibold text-xl justify-between ">
        <h3 className="scroll-m-20 text-2xl font-semibold tracking-tight">
          العربة
        </h3>
        <span className="text-muted-foreground">
          عدد المنتجات {arabicNumber(cartItems.numOfCartItems || 0, "number")}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {cartItems.data.items.map((product, idx) => {
          return (
            <Card
              key={product.product}
              className={cn(
                " animate-in fade-in slide-in-from-right-10 duration-700    flex! w-full  sm:flex-row!  sm:items-center border-b-primary ",
              )}
              style={{
                animationDelay: `${idx * 100}ms`, // or `${idx * 0.1}s`
              }}
            >
              <CardContent className="flex   grow items-center justify-start  font-semibold text-sm  text-justify">
                <div className="relative min-w-[100px] min-h-[100px]">
                  <Image
                    src={product.image}
                    alt="sdf"
                    fill
                    className="object-cover"
                  />
                </div>
                <CardHeader>
                  <CardTitle className="text-nowrap">{product.title}</CardTitle>
                </CardHeader>
              </CardContent>
              <div className=" gap-5 px-4  flex items-center justify-between">
                <div>
                  <QuantityInput
                    productId={product.product}
                    initialQuantity={product.quantity}
                  />
                </div>
                <div className="text-base text-muted-foreground font-semibold">
                  {arabicNumber(product.price, "price")}
                </div>

                <div className="text-destructive ">
                  <DeleteProductCart
                    productId={product.product}
                    title={product.title}
                  />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default CartPage;
