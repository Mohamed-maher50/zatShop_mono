"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { ArrowUpRight, Heart, MapPin, Package, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useShopping } from "@/features/shopping";
import { ContactFields } from "../components/account-fields";
import { AddressBook } from "../components/address-book";
import { useAccount } from "../hooks/use-account";
import { contactSchema } from "../schemas/account.schema";

export function ProfileView({
  locale,
  initialTab = "details",
}: {
  locale: string;
  initialTab?: "details" | "address" | "orders";
}) {
  const account = useAccount();
  const { favorites } = useShopping();
  const [detailsErrors, setDetailsErrors] = useState<
    Record<string, string[] | undefined>
  >({});
  const [message, setMessage] = useState("");
  function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = contactSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    if (!parsed.success) {
      setDetailsErrors(parsed.error.flatten().fieldErrors);
      setMessage("");
      return;
    }
    setDetailsErrors({});
    setMessage(
      account.saveDetails(parsed.data)
        ? "Your details have been saved on this browser."
        : "Your details are saved for this session. Browser storage is unavailable.",
    );
  }
  const name = account.details
    ? `${account.details.firstName} ${account.details.lastName}`
    : "Your own little corner";
  const initials = account.details
    ? `${account.details.firstName[0]}${account.details.lastName[0]}`.toUpperCase()
    : "Z";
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
        <span aria-current="page">Profile</span>
      </nav>
      <div className="pb-10 pt-5">
        <p className="mb-4 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          A little more personal
        </p>
        <h1 className="text-4xl font-medium tracking-[-0.05em] sm:text-5xl">
          Your profile.
        </h1>
        <p className="mt-5 text-sm text-muted-foreground">
          Your details, your favourites, your everyday rituals.
        </p>
      </div>
      {!account.ready ? (
        <p role="status" className="py-16 text-sm text-muted-foreground">
          Loading your browser profile…
        </p>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="space-y-5">
            <Card className="gap-0 rounded-none border-0 bg-muted p-7 shadow-none">
              <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-primary text-lg font-medium text-primary-foreground">
                {initials}
              </div>
              <h2 className="text-xl font-medium tracking-tight">{name}</h2>
              <p className="mt-2 break-all text-xs text-muted-foreground">
                {account.details?.email ?? "Make yourself at home."}
              </p>
              <Badge
                variant="outline"
                className="mt-5 w-fit rounded-none text-[9px] font-normal"
              >
                Guest profile · this browser
              </Badge>
              <p className="mt-4 text-[11px] leading-6 text-muted-foreground">
                These details are stored locally on this device. This is not a
                signed-in or verified online account.
              </p>
            </Card>
            <div className="space-y-3 border p-5">
              <Link
                href={`/${locale}/favorites`}
                className="flex items-center gap-3 text-xs"
              >
                <Heart className="size-4" />
                Your favorites
                <span className="ms-auto text-muted-foreground">
                  {favorites.length}
                </span>
              </Link>
              <Link
                href={`/${locale}/checkout`}
                className="flex items-center gap-3 border-t pt-3 text-xs"
              >
                <Package className="size-4" />
                Checkout
                <ArrowUpRight className="ms-auto size-3" />
              </Link>
            </div>
            <Button
              asChild
              variant="link"
              className="h-auto gap-2 px-0 text-xs"
            >
              <Link href={`/${locale}/search`}>
                Back to the collection <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
          </aside>
          <Tabs
            key={initialTab}
            defaultValue={initialTab}
            className="min-w-0 gap-7"
          >
            <TabsList className="grid h-auto w-full grid-cols-3 rounded-none border-b bg-transparent p-0">
              <TabsTrigger
                value="details"
                className="gap-1 rounded-none border-0 px-1 py-3 text-[10px] data-[state=active]:border-b data-[state=active]:border-primary data-[state=active]:shadow-none sm:gap-1.5 sm:px-3 sm:text-xs"
              >
                <UserRound className="size-3.5" />
                <span>
                  <span className="hidden sm:inline">Personal </span>details
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="address"
                className="gap-1 rounded-none border-0 px-1 py-3 text-[10px] data-[state=active]:border-b data-[state=active]:border-primary data-[state=active]:shadow-none sm:gap-1.5 sm:px-3 sm:text-xs"
              >
                <MapPin className="size-3.5" />
                Address
              </TabsTrigger>
              <TabsTrigger
                value="orders"
                className="gap-1 rounded-none border-0 px-1 py-3 text-[10px] data-[state=active]:border-b data-[state=active]:border-primary data-[state=active]:shadow-none sm:gap-1.5 sm:px-3 sm:text-xs"
              >
                <Package className="size-3.5" />
                <span>
                  <span className="hidden sm:inline">Demo </span>orders (
                  {account.orders.length})
                </span>
              </TabsTrigger>
            </TabsList>
            <TabsContent value="details">
              <div className="border p-6 sm:p-8">
                <h2 className="text-xl font-medium tracking-tight">
                  The details that make it yours.
                </h2>
                <p className="mb-7 mt-3 text-xs leading-6 text-muted-foreground">
                  Save your contact details here to prefill checkout. Please
                  only save personal information on a device you trust.
                </p>
                <form
                  key={JSON.stringify(account.details)}
                  onSubmit={saveDetails}
                  noValidate
                >
                  <ContactFields
                    values={account.details ?? undefined}
                    errors={detailsErrors}
                  />
                  {Object.keys(detailsErrors).length > 0 && (
                    <p role="alert" className="mt-4 text-xs text-destructive">
                      Please check the highlighted contact details.
                    </p>
                  )}
                  <Button
                    type="submit"
                    className="mt-7 h-11 rounded-none px-6 text-xs"
                  >
                    Save details on this browser
                  </Button>
                </form>
              </div>
            </TabsContent>
            <TabsContent value="address">
              <AddressBook />
            </TabsContent>
            <TabsContent value="orders">
              <h2 className="mb-3 text-xl font-medium tracking-tight">
                Your demo orders.
              </h2>
              <p className="mb-6 text-xs leading-6 text-muted-foreground">
                Preview orders created on this browser. No payment was taken and
                no real order was submitted.
              </p>
              {account.orders.length === 0 ? (
                <div className="flex flex-col items-center border bg-muted/40 px-6 py-12 text-center">
                  <Package className="mb-5 size-8" strokeWidth={1} />
                  <h3 className="text-xl font-medium">A fresh start.</h3>
                  <p className="mt-3 text-xs leading-6 text-muted-foreground">
                    Your saved demo checkout summaries will appear here.
                  </p>
                  <Button
                    asChild
                    variant="outline"
                    className="mt-6 rounded-none text-xs"
                  >
                    <Link href={`/${locale}/search`}>
                      Find your first favourite
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-5">
                  {account.orders.map((order) => (
                    <Card
                      key={order.id}
                      className="gap-0 rounded-none p-5 shadow-none sm:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
                        <div>
                          <h3 className="text-sm font-medium">{order.id}</h3>
                          <p className="mt-1 text-[11px] text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString(
                              locale === "ar" ? "ar-EG" : "en-GB",
                            )}{" "}
                            ·{" "}
                            {order.items.reduce(
                              (sum, item) => sum + item.quantity,
                              0,
                            )}{" "}
                            items
                          </p>
                        </div>
                        <Badge
                          variant="secondary"
                          className="rounded-none text-[9px]"
                        >
                          Demo · not submitted
                        </Badge>
                      </div>
                      <details className="py-4">
                        <summary className="cursor-pointer text-xs">
                          View saved items
                        </summary>
                        <div className="mt-4 space-y-4">
                          {order.items.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center gap-3"
                            >
                              <div className="relative size-12 shrink-0 bg-muted">
                                <Image
                                  src={item.imageSrc}
                                  alt={item.name}
                                  fill
                                  sizes="48px"
                                  className="object-contain p-1"
                                />
                              </div>
                              <div className="flex-1">
                                <p className="text-xs">{item.name}</p>
                                <p className="mt-1 text-[10px] text-muted-foreground">
                                  Quantity {item.quantity}
                                </p>
                              </div>
                              <span className="text-xs">
                                EGP{" "}
                                {(item.price * item.quantity).toLocaleString(
                                  "en-US",
                                )}
                              </span>
                            </div>
                          ))}
                        </div>
                      </details>
                      <div className="flex justify-between border-t pt-4 text-sm font-medium">
                        <span>Total incl. demo delivery</span>
                        <span>EGP {order.total.toLocaleString("en-US")}</span>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
            {message && (
              <p
                role="status"
                className="border bg-muted p-4 text-xs leading-6"
              >
                {message}
              </p>
            )}
          </Tabs>
        </div>
      )}
    </main>
  );
}
