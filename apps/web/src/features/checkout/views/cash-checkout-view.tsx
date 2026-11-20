"use client";

import { useTranslations } from "next-intl";
import { useWatch } from "react-hook-form";

import {
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
} from "@/components";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { AddressBookFields } from "@/features/account";
import { CartItemCard } from "@/features/cart";
import { apiQuery } from "@/lib";
import { Link } from "@/lib/navigation";

import { useCashCheckoutForm } from "../hooks/use-cash-checkout-form";

export function CashCheckoutView() {
  const t = useTranslations("checkoutCash");
  const {
    cart,
    chooseAddress,
    clearSubmissionError,
    form,
    isSubmitting,
    onSubmit,
    order,
    savedAddresses,
    selectedAddressId,
    submissionError,
  } = useCashCheckoutForm();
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
        <div className="grid gap-10 pt-10 lg:grid-cols-[1.2fr_0.8fr]">
          <Form {...form}>
            <form onSubmit={onSubmit} className="space-y-7" noValidate>
              <h2 className="text-xl font-medium">{t("shippingAddress")}</h2>
              {savedAddresses.length > 0 && (
                <label className="block space-y-2 text-sm">
                  <span>{t("savedAddress")}</span>
                  <select
                    value={selectedAddressId}
                    onChange={(event) => chooseAddress(event.target.value)}
                    className="h-11 w-full border border-border bg-background px-3"
                  >
                    <option value="">{t("newAddress")}</option>
                    {savedAddresses.map((address) =>
                      address._id ? (
                        <option key={address._id} value={address._id}>
                          {address.fullName} — {address.address}
                        </option>
                      ) : null,
                    )}
                  </select>
                </label>
              )}
              <AddressBookFields form={form} showDefault={false} />
              {governorates.isError && (
                <p role="alert" className="text-sm text-destructive">
                  {t("locationsLoadFailed")}
                </p>
              )}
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
                {isSubmitting ? t("placingOrder") : t("placeOrder")}
              </Button>
            </form>
          </Form>
          <aside className="h-fit space-y-5 border bg-muted/30 p-6">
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
