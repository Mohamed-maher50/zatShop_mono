"use client";

import type { FormEvent } from "react";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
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
import { Link } from "@/lib/navigation";
import {
  Eyebrow,
  PageBreadcrumb,
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
} from "@/components";
import { AddressFields, ContactFields, useAccount } from "@/features/account";
import type { DemoOrder } from "@/features/account";
import { useCart } from "@/features/cart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { CheckoutSectionCard } from "../components/checkout-section-card";
import { DeliveryOptionCard } from "../components/delivery-option-card";
import { OrderSummary } from "../components/order-summary";
import { SavedAddressChoiceCard } from "../components/saved-address-choice-card";
import { checkoutSchema } from "../schemas/checkout.schema";
import type { CheckoutInput } from "../schemas/checkout.schema";
import { getCheckoutTotals } from "../shared/checkout-totals";
import type { DeliveryMethod } from "../shared/checkout-totals";
import { CashCheckoutView } from "./cash-checkout-view";

export function CheckoutView() {
  const { status } = useSession();
  const tCheckout = useTranslations("checkoutCash");
  if (status === "authenticated") return <CashCheckoutView />;
  if (status === "loading")
    return (
      <PageContainer className="py-16">
        <p role="status">{tCheckout("loading")}</p>
      </PageContainer>
    );
  return <DemoCheckoutView />;
}

function DemoCheckoutView() {
  const tCart = useTranslations("cart");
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
  async function createDemoOrder() {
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
    if (!(await cart.clearCart())) {
      submitted.current = false;
      return;
    }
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
  }

  return (
    <PageContainer className="min-h-[65vh] pb-20">
      <PageBreadcrumb
        label="Breadcrumb"
        items={[{ label: "Home", href: "/" }, { label: "Checkout" }]}
      />
      <PageHeader className="block pb-9 sm:pb-9">
        <Eyebrow>A few good things, almost yours</Eyebrow>
        <PageTitle>Checkout.</PageTitle>
        <PageDescription>
          Review your favourites, add your delivery details, and try the
          checkout experience.
        </PageDescription>
      </PageHeader>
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

      {cart.loadFailed ? (
        <div className="py-16">
          <p role="alert" className="text-sm text-destructive">
            {tCart("loadFailed")}
          </p>
          <Button variant="outline" onClick={cart.retry} className="mt-4">
            {tCart("retry")}
          </Button>
        </div>
      ) : !cart.ready || !account.ready ? (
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
              <Link href="/profile?tab=orders">
                View demo orders <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-none text-xs"
            >
              <Link href="/search">Keep exploring</Link>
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
              <Link href="/search">
                Shop the collection <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-none text-xs"
            >
              <Link href="/favorites">Your favorites</Link>
            </Button>
          </div>
        </section>
      ) : (
        <div className="grid items-start gap-9 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
          <div>
            {step === "details" ? (
              <form onSubmit={review} noValidate className="space-y-8">
                <CheckoutSectionCard
                  title="Contact details"
                  prefix={
                    <span className="text-xs text-muted-foreground">01</span>
                  }
                >
                  <ContactFields values={contactValues} errors={errors} />
                </CheckoutSectionCard>
                <CheckoutSectionCard
                  title="Delivery address"
                  prefix={
                    <span className="text-xs text-muted-foreground">02</span>
                  }
                >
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
                          <SavedAddressChoiceCard
                            key={item.id}
                            address={item}
                            isDefault={item.id === account.defaultAddressId}
                            selected={addressChoice === item.id}
                          />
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
                        href="/profile?tab=address"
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
                </CheckoutSectionCard>
                <CheckoutSectionCard
                  title="Delivery preference"
                  prefix={<Truck className="size-4" />}
                >
                  <RadioGroup
                    name="delivery"
                    value={delivery}
                    onValueChange={(value) => {
                      if (value === "standard" || value === "express")
                        setDelivery(value);
                    }}
                    className="gap-3"
                  >
                    <DeliveryOptionCard
                      value="standard"
                      title="Standard delivery"
                      description="Demo estimate · free from EGP 1,500"
                      price="EGP 50"
                    />
                    <DeliveryOptionCard
                      value="express"
                      title="Express delivery"
                      description="Demo estimate"
                      price="EGP 100"
                    />
                  </RadioGroup>
                </CheckoutSectionCard>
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
                  onClick={() => {
                    void createDemoOrder();
                  }}
                  disabled={cart.isSaving}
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
    </PageContainer>
  );
}
