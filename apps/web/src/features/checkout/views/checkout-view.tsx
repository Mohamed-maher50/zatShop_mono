"use client";

import { useSession } from "next-auth/react";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
} from "@/components";
import { Button } from "@/components/ui/button";
import { CartItemCard, useCart } from "@/features/cart";
import { Link } from "@/lib/navigation";
import { CashCheckoutView } from "./cash-checkout-view";
import { CheckoutProgress } from "../components/checkout-progress";
import type { CityOption } from "@/features/cities";
import type { GovernmentOption } from "@/features/governments";

export function CheckoutView({
  cities,
  governments,
}: {
  cities: CityOption[];
  governments: GovernmentOption[];
}) {
  const { status } = useSession();
  const t = useTranslations("checkoutCash");
  if (status === "authenticated") {
    return <CashCheckoutView cities={cities} governments={governments} />;
  }
  if (status === "loading") {
    return (
      <PageContainer className="py-16">
        <p role="status">{t("loading")}</p>
      </PageContainer>
    );
  }
  return <GuestCheckoutGate />;
}

function GuestCheckoutGate() {
  const cart = useCart();
  const t = useTranslations("checkoutCash");
  return (
    <PageContainer className="min-h-[65vh] pb-20">
      <PageHeader className="border-b pb-9">
        <PageTitle>{t("title")}</PageTitle>
        <PageDescription>{t("description")}</PageDescription>
      </PageHeader>
      <CheckoutProgress current={0} />
      {!cart.ready ? (
        <p role="status" className="py-12">
          {t("loading")}
        </p>
      ) : cart.items.length === 0 ? (
        <section className="flex flex-col items-center border bg-muted/30 px-6 py-16 text-center">
          <ShoppingBag className="mb-6 size-10" strokeWidth={1} />
          <h2 className="text-2xl font-medium">{t("emptyCart")}</h2>
          <Button asChild variant="outline" className="mt-7">
            <Link href="/search">{t("shop")}</Link>
          </Button>
        </section>
      ) : (
        <div className="grid items-start gap-9 pt-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
          <section className="border p-6 sm:p-8">
            <h2 className="text-xl font-medium tracking-tight">
              {t("signInTitle")}
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              {t("signInDescription")}
            </p>
            <Button asChild className="mt-7 h-12 rounded-none">
              <Link href="/auth/signin?callbackUrl=/checkout">
                {t("signInContinue")} <ArrowRight className="size-4" />
              </Link>
            </Button>
          </section>
          <aside className="h-fit space-y-5 border bg-muted/30 p-6 sm:p-8">
            <h2 className="text-xl font-medium tracking-tight">
              {t("bagTitle")}
            </h2>
            {cart.items.map((item) => (
              <CartItemCard
                key={item.id}
                item={item}
                onChangeQuantity={cart.changeQuantity}
                disabled={cart.isSaving}
                variant="summary"
              />
            ))}
            <p className="mt-6 border-t pt-4 text-sm font-medium">
              {t("subtotal")}: EGP{" "}
              {cart.items
                .reduce((sum, item) => sum + item.price * item.quantity, 0)
                .toLocaleString("en-US")}
            </p>
          </aside>
        </div>
      )}
    </PageContainer>
  );
}
