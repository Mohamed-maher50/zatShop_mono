"use client";

import type { FormEvent } from "react";
import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  MapPin,
  ShoppingBag,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { AddressFields, ContactFields, useAccount } from "@/features/account";
import type { DemoOrder } from "@/features/account";
import { useCart } from "@/features/cart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { OrderSummary } from "../components/order-summary";
import { checkoutSchema } from "../schemas/checkout.schema";
import type { CheckoutInput } from "../schemas/checkout.schema";
import { getCheckoutTotals } from "../shared/checkout-totals";
import type { DeliveryMethod } from "../shared/checkout-totals";

export function CheckoutView({ locale }: { locale: string }) {
  const cart = useCart();
  const account = useAccount();
  const [step, setStep] = useState<"details" | "review">("details");
  const [draft, setDraft] = useState<CheckoutInput | null>(null);
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>(
    {},
  );
  const [delivery, setDelivery] = useState<DeliveryMethod>("standard");
  const [saveDetails, setSaveDetails] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null,
  );
  const [completedOrder, setCompletedOrder] = useState<DemoOrder | null>(null);
  const [persisted, setPersisted] = useState(true);
  const submitted = useRef(false);
  const addressChoice =
    selectedAddressId ?? account.defaultAddressId ?? "new-address";
  const selectedAddress = account.addresses.find(
    (item) => item.id === addressChoice,
  );
  const contactValues = draft ?? account.details ?? undefined;
  const addressValues = draft ?? selectedAddress;

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = checkoutSchema.safeParse({
      ...Object.fromEntries(new FormData(event.currentTarget)),
      delivery,
      payment: "cash-on-delivery",
    });
    if (!result.success) {
      setErrors(result.error.flatten().fieldErrors);
      return;
    }
    setErrors({});
    setDraft(result.data);
    setStep("review");
  }
  function createDemoOrder() {
    if (!draft || !cart.ready || cart.items.length === 0 || submitted.current)
      return;
    submitted.current = true;
    const order: DemoOrder = {
      id: `DEMO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      items: cart.items.map((item) => ({ ...item })),
      ...getCheckoutTotals(cart.items, delivery),
      delivery,
    };
    setPersisted(account.addDemoOrder(order));
    if (saveDetails) {
      const {
        firstName,
        lastName,
        email,
        phone,
        address,
        apartment,
        city,
        governorate,
        postalCode,
      } = draft;
      account.saveCheckoutDetails(
        { firstName, lastName, email, phone },
        { address, apartment, city, governorate, postalCode },
      );
    }
    setCompletedOrder(order);
    cart.clearCart();
  }

  return (
    <main
      id="main"
      className="mx-auto min-h-[65vh] max-w-[1360px] px-5 pb-20 sm:px-8 lg:px-12"
    >
      <nav
        aria-label="Breadcrumb"
        className="py-6 text-xs text-muted-foreground"
      >
        <Link href={`/${locale}`} className="hover:underline">
          Home
        </Link>
        <span className="mx-3" aria-hidden="true">
          /
        </span>
        <span aria-current="page">Checkout</span>
      </nav>
      <div className="pb-9 pt-5">
        <p className="mb-4 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          A few good things, almost yours
        </p>
        <h1 className="text-4xl font-medium tracking-[-0.05em] sm:text-5xl">
          Checkout.
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground">
          Review your favourites, add your delivery details, and try the
          checkout experience.
        </p>
      </div>
      <div className="mb-8 flex items-start gap-3 border bg-muted px-5 py-4 text-xs leading-6">
        <CreditCard className="mt-1 size-4 shrink-0" />
        <p>
          <span className="font-medium">Demo checkout.</span> This collection is
          a preview. No payment will be taken, no real order will be submitted,
          and nothing will be shipped.
        </p>
      </div>
      <ol
        aria-label="Checkout progress"
        className="mb-10 flex gap-4 border-b pb-6 sm:gap-10"
      >
        {["Delivery", "Review", "Complete"].map((label, index) => {
          const current = completedOrder ? 2 : step === "review" ? 1 : 0;
          return (
            <li
              key={label}
              aria-current={index === current ? "step" : undefined}
              className={cn(
                "flex items-center gap-2 text-[11px] text-muted-foreground",
                index <= current && "text-foreground",
              )}
            >
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-full border text-[10px]",
                  index <= current &&
                    "border-primary bg-primary text-primary-foreground",
                )}
              >
                {index < current ? <Check className="size-3" /> : index + 1}
              </span>
              {label}
            </li>
          );
        })}
      </ol>

      {!cart.ready || !account.ready ? (
        <p role="status" className="py-16 text-sm text-muted-foreground">
          Loading your bag and saved details…
        </p>
      ) : completedOrder ? (
        <section className="mx-auto max-w-2xl border p-7 text-center sm:p-12">
          <CheckCircle2 className="mx-auto mb-6 size-12" strokeWidth={1} />
          <Badge variant="secondary" className="mb-5 rounded-none">
            Demo summary saved
          </Badge>
          <h2 className="text-3xl font-medium tracking-tight">
            A little preview, all wrapped up.
          </h2>
          <p className="mt-5 text-sm leading-7 text-muted-foreground">
            Thanks{draft?.firstName ? `, ${draft.firstName}` : ""}. Your demo
            summary is saved{" "}
            {persisted ? "in this browser" : "for this session"}. It is not a
            purchase confirmation.
          </p>
          <div className="my-7 space-y-3 border-y py-6 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Demo reference</span>
              <span>{completedOrder.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estimated total</span>
              <span>EGP {completedOrder.total.toLocaleString("en-US")}</span>
            </div>
          </div>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild className="h-11 rounded-none text-xs">
              <Link href={`/${locale}/profile?tab=orders`}>
                View demo orders <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-none text-xs"
            >
              <Link href={`/${locale}/search`}>Keep exploring</Link>
            </Button>
          </div>
        </section>
      ) : cart.items.length === 0 ? (
        <section className="flex flex-col items-center border bg-muted/30 px-6 py-16 text-center">
          <ShoppingBag className="mb-6 size-10" strokeWidth={1} />
          <h2 className="text-2xl font-medium tracking-tight">
            Your bag is waiting for a good thing.
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
            Add a favourite from the collection to start checkout. Saved items
            are waiting on your favorites page, too.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild className="h-11 rounded-none px-6 text-xs">
              <Link href={`/${locale}/search`}>
                Shop the collection <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-none text-xs"
            >
              <Link href={`/${locale}/favorites`}>Your favorites</Link>
            </Button>
          </div>
        </section>
      ) : (
        <div className="grid items-start gap-9 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
          <div>
            {step === "details" ? (
              <form onSubmit={review} noValidate className="space-y-8">
                <section className="border p-6 sm:p-8">
                  <h2 className="mb-6 flex items-center gap-3 text-xl font-medium tracking-tight">
                    <span className="text-xs text-muted-foreground">01</span>
                    Contact details
                  </h2>
                  <ContactFields values={contactValues} errors={errors} />
                </section>
                <section className="border p-6 sm:p-8">
                  <h2 className="mb-6 flex items-center gap-3 text-xl font-medium tracking-tight">
                    <span className="text-xs text-muted-foreground">02</span>
                    Delivery address
                  </h2>
                  {account.addresses.length > 0 && (
                    <div className="mb-7">
                      <p className="mb-4 text-xs text-muted-foreground">
                        Choose a previous address or enter a new one.
                      </p>
                      <RadioGroup
                        aria-label="Saved delivery addresses"
                        value={addressChoice}
                        onValueChange={(id) => {
                          setSelectedAddressId(id);
                          setDraft(null);
                          setErrors({});
                        }}
                        className="gap-3"
                      >
                        {account.addresses.map((item) => (
                          <label
                            key={item.id}
                            className={cn(
                              "flex cursor-pointer items-start gap-3 border p-4",
                              addressChoice === item.id &&
                                "border-primary bg-muted/40",
                            )}
                          >
                            <RadioGroupItem
                              value={item.id}
                              className="mt-0.5"
                            />
                            <span className="min-w-0 flex-1 text-xs">
                              <span className="flex flex-wrap items-center gap-2 font-medium">
                                {item.label}
                                {item.id === account.defaultAddressId && (
                                  <Badge
                                    variant="secondary"
                                    className="rounded-none text-[9px]"
                                  >
                                    Default
                                  </Badge>
                                )}
                              </span>
                              <span className="mt-2 block break-words leading-6 text-muted-foreground">
                                {item.address}
                                {item.apartment && `, ${item.apartment}`}
                                <br />
                                {item.city}, {item.governorate}
                                {item.postalCode && `, ${item.postalCode}`},
                                Egypt
                              </span>
                            </span>
                          </label>
                        ))}
                        <label
                          className={cn(
                            "flex cursor-pointer items-center gap-3 border p-4 text-xs",
                            addressChoice === "new-address" &&
                              "border-primary bg-muted/40",
                          )}
                        >
                          <RadioGroupItem value="new-address" />
                          Use a new address
                        </label>
                      </RadioGroup>
                      <Link
                        href={`/${locale}/profile?tab=address`}
                        className="mt-4 inline-block text-xs underline underline-offset-4"
                      >
                        Manage saved addresses
                      </Link>
                    </div>
                  )}
                  <AddressFields
                    key={addressChoice}
                    values={addressValues}
                    errors={errors}
                  />
                  <label className="mt-6 flex items-start gap-3 text-xs leading-6">
                    <Checkbox
                      checked={saveDetails}
                      onCheckedChange={(checked) =>
                        setSaveDetails(checked === true)
                      }
                      className="mt-1"
                    />
                    Save these details on this browser for next time.
                  </label>
                </section>
                <section className="border p-6 sm:p-8">
                  <h2 className="mb-6 flex items-center gap-3 text-xl font-medium tracking-tight">
                    <Truck className="size-4" />
                    Delivery preference
                  </h2>
                  <RadioGroup
                    name="delivery"
                    value={delivery}
                    onValueChange={(value) => {
                      if (value === "standard" || value === "express")
                        setDelivery(value);
                    }}
                    className="gap-3"
                  >
                    <label className="flex cursor-pointer items-center gap-3 border p-4">
                      <RadioGroupItem value="standard" />
                      <span className="flex-1 text-xs">
                        Standard delivery
                        <span className="mt-1 block text-[10px] text-muted-foreground">
                          Demo estimate · free from EGP 1,500
                        </span>
                      </span>
                      <span className="text-xs">EGP 50</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-3 border p-4">
                      <RadioGroupItem value="express" />
                      <span className="flex-1 text-xs">
                        Express delivery
                        <span className="mt-1 block text-[10px] text-muted-foreground">
                          Demo estimate
                        </span>
                      </span>
                      <span className="text-xs">EGP 100</span>
                    </label>
                  </RadioGroup>
                </section>
                {Object.keys(errors).length > 0 && (
                  <p
                    role="alert"
                    className="border border-destructive/30 bg-destructive/5 p-4 text-xs text-destructive"
                  >
                    Please check the highlighted details before continuing.
                  </p>
                )}
                <Button
                  type="submit"
                  className="h-12 w-full rounded-none text-xs"
                >
                  Review demo order <ArrowRight className="size-4" />
                </Button>
              </form>
            ) : (
              <section className="space-y-6 border p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-xl font-medium tracking-tight">
                    One last look.
                  </h2>
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto px-0 text-xs"
                    onClick={() => setStep("details")}
                  >
                    Edit details
                  </Button>
                </div>
                <div className="border-y py-6">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-medium">
                    <MapPin className="size-4" />
                    Deliver to
                  </h3>
                  <p className="text-sm">
                    {draft?.firstName} {draft?.lastName}
                  </p>
                  <p className="mt-2 text-xs leading-6 text-muted-foreground">
                    {draft?.address}
                    {draft?.apartment ? `, ${draft.apartment}` : ""}
                    <br />
                    {draft?.city}, {draft?.governorate}
                    {draft?.postalCode ? `, ${draft.postalCode}` : ""}, Egypt
                    <br />
                    {draft?.email}
                    <br />
                    {draft?.phone}
                  </p>
                </div>
                <div>
                  <h3 className="mb-3 text-xs font-medium">
                    Payment preference
                  </h3>
                  <div className="border bg-muted/40 p-4 text-xs leading-6">
                    Cash on delivery · preview only
                    <p className="text-muted-foreground">
                      Online card payment is not connected. This demo does not
                      create a payment or delivery obligation.
                    </p>
                  </div>
                </div>
                <p className="text-xs leading-6 text-muted-foreground">
                  Creating a demo order saves the item summary locally and
                  empties this bag. Your contact and address details are only
                  saved if you selected that option.
                </p>
                <Button
                  type="button"
                  onClick={createDemoOrder}
                  className="h-12 w-full rounded-none text-xs"
                >
                  Create demo order <ArrowRight className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="link"
                  onClick={() => setStep("details")}
                  className="h-auto gap-2 px-0 text-xs"
                >
                  <ArrowLeft className="size-3" />
                  Back to delivery
                </Button>
              </section>
            )}
          </div>
          <OrderSummary delivery={delivery} />
        </div>
      )}
    </main>
  );
}
