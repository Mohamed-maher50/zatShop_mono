"use client";

import { useLocale, useTranslations } from "next-intl";
import { useWatch } from "react-hook-form";
import { useState } from "react";
import { ArrowRight, MapPin, Truck } from "lucide-react";

import {
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
} from "@/components";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import type { CarouselApi } from "@/components/ui/carousel";
import { AddressBookFields } from "@/features/account";
import { CartItemCard } from "@/features/cart";
import { apiQuery } from "@/lib";
import { Link } from "@/lib/navigation";

import { useCashCheckoutForm } from "../hooks/use-cash-checkout-form";
import { CheckoutSectionCard } from "../components/checkout-section-card";
import { CheckoutProgress } from "../components/checkout-progress";
import { CheckoutAddressChoiceCard } from "../components/checkout-address-choice-card";
import { cn } from "@/lib/utils";

export function CashCheckoutView() {
  const t = useTranslations("checkoutCash");
  const locale = useLocale();
  const {
    cart,
    chooseAddress,
    clearSubmissionError,
    form,
    isSubmitting,
    submitOrder,
    order,
    savedAddresses,
    selectedAddressId,
    submissionError,
  } = useCashCheckoutForm();
  const [step, setStep] = useState<"details" | "review">("details");
  const [addressCarousel, setAddressCarousel] = useState<CarouselApi>();
  const governorateId = useWatch({
    control: form.control,
    name: "governorate",
  });
  const governorates = apiQuery.useQuery("get", "/governments", {
    params: { query: { limit: 100, page: 1 } },
  });
  const shippingPrice = governorates.data?.data?.find(
    (item) => item._id === governorateId,
  )?.shappingPrice;

  return (
    <PageContainer className="min-h-[65vh] pb-20">
      <PageHeader className="border-b pb-9">
        <PageTitle>{t("title")}</PageTitle>
        <PageDescription>{t("description")}</PageDescription>
      </PageHeader>
      <CheckoutProgress current={order ? 2 : step === "review" ? 1 : 0} />
      {order ? (
        <section className="mx-auto max-w-2xl space-y-5 py-12 text-center">
          <h2 className="text-2xl font-medium">{t("successTitle")}</h2>
          <p>{t("successDescription")}</p>
          {order._id && (
            <p className="text-sm">{t("orderId", { id: order._id })}</p>
          )}
          {order.totalOrderPrice !== undefined && (
            <p className="font-medium">
              {t("chargedTotal", { total: order.totalOrderPrice })}
            </p>
          )}
          <Button asChild>
            <Link href="/profile?tab=orders">{t("viewOrders")}</Link>
          </Button>
        </section>
      ) : submissionError ? (
        <div className="space-y-4 py-12">
          <p role="alert" className="text-destructive">
            {submissionError}
          </p>
          <Button asChild variant="outline">
            <Link href="/profile?tab=orders">{t("viewOrders")}</Link>
          </Button>
          {cart.cartId && (
            <Button variant="outline" onClick={clearSubmissionError}>
              {t("retry")}
            </Button>
          )}
        </div>
      ) : cart.loadFailed ? (
        <div className="py-12">
          <p role="alert" className="text-destructive">
            {t("cartLoadFailed")}
          </p>
          <Button variant="outline" className="mt-4" onClick={cart.retry}>
            {t("retry")}
          </Button>
        </div>
      ) : !cart.ready ? (
        <p role="status" className="py-12">
          {t("loading")}
        </p>
      ) : !cart.cartId || cart.items.length === 0 ? (
        <div className="py-12">
          <p>{t("emptyCart")}</p>
          <Button asChild variant="outline" className="mt-4">
            <Link href="/search">{t("shop")}</Link>
          </Button>
        </div>
      ) : (
        <div className="grid min-w-0 gap-10 pt-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <Form {...form}>
            {step === "details" ? (
              <form
                onSubmit={form.handleSubmit(() => setStep("review"))}
                className="min-w-0 space-y-7"
                noValidate
              >
                <CheckoutSectionCard
                  title={t("shippingAddress")}
                  prefix={<MapPin className="size-4" />}
                >
                  <RadioGroup
                    aria-label={t("savedAddress")}
                    value={selectedAddressId || "new-address"}
                    onValueChange={(id) => {
                      chooseAddress(id === "new-address" ? "" : id);
                      if (id !== "new-address") {
                        const index = savedAddresses.findIndex(
                          (address) => address._id === id,
                        );
                        if (index >= 0) addressCarousel?.scrollTo(index);
                      }
                    }}
                    className="mb-7 min-w-0 gap-3"
                  >
                    {savedAddresses.length > 0 && (
                      <div className="min-w-0 space-y-3">
                        <Carousel
                          aria-label={t("savedAddress")}
                          opts={{
                            align: "start",
                            direction: locale === "ar" ? "rtl" : "ltr",
                          }}
                          setApi={setAddressCarousel}
                          className="min-w-0 max-w-full space-y-3"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-sm">{t("savedAddress")}</p>
                            {savedAddresses.length > 1 && (
                              <div className="flex gap-2">
                                <CarouselPrevious
                                  type="button"
                                  aria-label={t("previousAddress")}
                                  className="static size-8 translate-y-0 rounded-none border-border bg-muted/40 shadow-none hover:bg-muted rtl:[&_svg]:rotate-180"
                                />
                                <CarouselNext
                                  type="button"
                                  aria-label={t("nextAddress")}
                                  className="static size-8 translate-y-0 rounded-none border-border bg-muted/40 shadow-none hover:bg-muted rtl:[&_svg]:rotate-180"
                                />
                              </div>
                            )}
                          </div>
                          <CarouselContent className="-ml-3 items-stretch rtl:ml-0 rtl:-mr-3">
                            {savedAddresses.map((address) =>
                              address._id ? (
                                <CarouselItem
                                  key={address._id}
                                  className={cn(
                                    "flex basis-[88%] pl-3 rtl:pl-0 rtl:pr-3",
                                    savedAddresses.length === 1 && "basis-full",
                                  )}
                                >
                                  <CheckoutAddressChoiceCard
                                    id={address._id}
                                    address={address}
                                    selected={selectedAddressId === address._id}
                                    defaultLabel={t("defaultAddress")}
                                  />
                                </CarouselItem>
                              ) : null,
                            )}
                          </CarouselContent>
                        </Carousel>
                      </div>
                    )}
                    <label
                      className={cn(
                        "flex cursor-pointer items-center gap-3 border p-4 text-xs",
                        !selectedAddressId && "border-primary bg-muted/40",
                      )}
                    >
                      <RadioGroupItem value="new-address" />
                      {t("newAddress")}
                    </label>
                  </RadioGroup>
                  <AddressBookFields form={form} showDefault={false} />
                  {governorates.isError && (
                    <p role="alert" className="text-sm text-destructive">
                      {t("locationsLoadFailed")}
                    </p>
                  )}
                </CheckoutSectionCard>
                <CheckoutSectionCard
                  title={t("shipping")}
                  prefix={<Truck className="size-4" />}
                >
                  <p className="text-sm text-muted-foreground">
                    {shippingPrice === undefined
                      ? t("chooseGovernorate")
                      : `EGP ${shippingPrice.toLocaleString("en-US")}`}
                  </p>
                </CheckoutSectionCard>
                {submissionError && (
                  <p role="alert" className="text-sm text-destructive">
                    {submissionError}
                  </p>
                )}
                <Button
                  type="submit"
                  disabled={
                    isSubmitting || cart.isSaving || shippingPrice === undefined
                  }
                  className="h-12 w-full rounded-none"
                >
                  {t("reviewOrder")} <ArrowRight className="size-4" />
                </Button>
              </form>
            ) : (
              <section className="space-y-6 border p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-medium">{t("reviewTitle")}</h2>
                  <Button
                    type="button"
                    variant="link"
                    onClick={() => setStep("details")}
                  >
                    {t("editDetails")}
                  </Button>
                </div>
                <div className="border-y py-6 text-sm">
                  <p className="font-medium">{form.getValues("fullName")}</p>
                  <p className="mt-2 text-muted-foreground">
                    {form.getValues("address")}, {form.getValues("city")}
                  </p>
                  <p className="text-muted-foreground">
                    {form.getValues("phone")}
                  </p>
                </div>
                <p className="text-sm">
                  {t("estimatedTotal")}: EGP{" "}
                  {shippingPrice === undefined
                    ? "—"
                    : (cart.total + shippingPrice).toLocaleString("en-US")}
                </p>
                <Button
                  type="button"
                  onClick={() => void submitOrder()}
                  disabled={
                    isSubmitting || cart.isSaving || shippingPrice === undefined
                  }
                  className="h-12 w-full rounded-none"
                >
                  {isSubmitting ? t("placingOrder") : t("placeOrder")}
                </Button>
              </section>
            )}
          </Form>
          <aside className="min-w-0 h-fit space-y-5 border bg-muted/30 p-6">
            <h2 className="text-xl font-medium">{t("summary")}</h2>
            {cart.items.map((item) => (
              <CartItemCard
                key={item.id}
                item={item}
                onChangeQuantity={cart.changeQuantity}
                disabled={isSubmitting || cart.isSaving}
                variant="summary"
              />
            ))}
            <div className="space-y-2 border-t pt-4 text-sm">
              <p className="flex justify-between">
                <span>{t("subtotal")}</span>
                <span>EGP {cart.subtotal.toLocaleString("en-US")}</span>
              </p>
              {cart.total !== cart.subtotal && (
                <p className="flex justify-between">
                  <span>{t("discount")}</span>
                  <span>
                    EGP {(cart.subtotal - cart.total).toLocaleString("en-US")}
                  </span>
                </p>
              )}
              <p className="flex justify-between">
                <span>{t("shipping")}</span>
                <span>
                  {shippingPrice === undefined
                    ? t("chooseGovernorate")
                    : `EGP ${shippingPrice.toLocaleString("en-US")}`}
                </span>
              </p>
              {shippingPrice !== undefined && (
                <p className="flex justify-between border-t pt-3 font-medium">
                  <span>{t("estimatedTotal")}</span>
                  <span>
                    EGP {(cart.total + shippingPrice).toLocaleString("en-US")}
                  </span>
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                {t("serverTotalNotice")}
              </p>
            </div>
          </aside>
        </div>
      )}
    </PageContainer>
  );
}
