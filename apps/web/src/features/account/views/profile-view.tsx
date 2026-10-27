"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { ArrowUpRight, Heart, MapPin, Package, UserRound } from "lucide-react";
import Link from "next/link";
import {
  Eyebrow,
  PageBreadcrumb,
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
  Paragraph,
  SectionTitle,
} from "@/components";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useShopping } from "@/features/shopping";
import { ContactFields } from "../components/account-fields";
import { AddressBook } from "../components/address-book";
import { DemoOrderCard } from "../components/demo-order-card";
import { ProfileSummaryCard } from "../components/profile-summary-card";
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
    <PageContainer className="min-h-[65vh] pb-20">
      <PageBreadcrumb
        label="Breadcrumb"
        items={[{ label: "Home", href: `/${locale}` }, { label: "Profile" }]}
      />
      <PageHeader className="block pb-10 sm:pb-10">
        <Eyebrow>A little more personal</Eyebrow>
        <PageTitle>Your profile.</PageTitle>
        <PageDescription className="leading-normal">
          Your details, your favourites, your everyday rituals.
        </PageDescription>
      </PageHeader>
      {!account.ready ? (
        <p role="status" className="py-16 text-sm text-muted-foreground">
          Loading your browser profile…
        </p>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="space-y-5">
            <ProfileSummaryCard
              initials={initials}
              name={name}
              email={account.details?.email}
            />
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
                <SectionTitle variant="compact">
                  The details that make it yours.
                </SectionTitle>
                <Paragraph size="small" muted className="mb-7 mt-3">
                  Save your contact details here to prefill checkout. Please
                  only save personal information on a device you trust.
                </Paragraph>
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
              <SectionTitle variant="compact" className="mb-3">
                Your demo orders.
              </SectionTitle>
              <Paragraph size="small" muted className="mb-6">
                Preview orders created on this browser. No payment was taken and
                no real order was submitted.
              </Paragraph>
              {account.orders.length === 0 ? (
                <div className="flex flex-col items-center border bg-muted/40 px-6 py-12 text-center">
                  <Package className="mb-5 size-8" strokeWidth={1} />
                  <h3 className="text-xl font-medium">A fresh start.</h3>
                  <Paragraph size="small" muted className="mt-3">
                    Your saved demo checkout summaries will appear here.
                  </Paragraph>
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
                    <DemoOrderCard
                      key={order.id}
                      order={order}
                      locale={locale}
                    />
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
    </PageContainer>
  );
}
