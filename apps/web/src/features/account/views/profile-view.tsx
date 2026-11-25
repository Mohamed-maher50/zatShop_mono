"use client";

import { useTranslations } from "next-intl";
import {
  ArrowUpRight,
  Heart,
  LockKeyhole,
  MapPin,
  Package,
  UserRound,
} from "lucide-react";
import { Link } from "@/lib/navigation";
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
import { Form } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWishlist } from "@/features/wishlist";
import { ProfileFields } from "../components/account-fields";
import { AddressBook } from "../components/address-book";
import { UserOrders } from "../components/user-orders";
import { ProfileSummaryCard } from "../components/profile-summary-card";
import { ChangePasswordForm } from "../components/change-password-form";
import { useProfileForm } from "../hooks/use-profile-form";
import type { CityOption } from "@/features/cities";
import type { GovernmentOption } from "@/features/governments";

export function ProfileView({
  cities,
  governments,
  initialTab = "details",
}: {
  cities: CityOption[];
  governments: GovernmentOption[];
  initialTab?: "details" | "address" | "orders" | "password";
}) {
  const t = useTranslations("account.profile");
  const { form, onSubmit, profile, profileQuery, saving } = useProfileForm();
  const { products: favorites } = useWishlist();
  const initials = profile?.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <PageContainer className="min-h-[65vh] pb-20">
      <PageBreadcrumb
        label={t("breadcrumb")}
        items={[{ label: t("home"), href: "/" }, { label: t("title") }]}
      />
      <PageHeader className="block pb-10 sm:pb-10">
        <Eyebrow>{t("eyebrow")}</Eyebrow>
        <PageTitle>{t("title")}</PageTitle>
        <PageDescription className="leading-normal">
          {t("description")}
        </PageDescription>
      </PageHeader>
      {profileQuery.isPending ? (
        <p role="status" className="py-16 text-sm text-muted-foreground">
          {t("loading")}
        </p>
      ) : profileQuery.isError || !profile ? (
        <div className="flex flex-col items-start gap-4 border p-6 sm:p-8">
          <p role="alert" className="text-sm text-destructive">
            {t("loadError")}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => profileQuery.refetch()}
          >
            {t("retry")}
          </Button>
        </div>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="space-y-5">
            <ProfileSummaryCard
              initials={initials || "Z"}
              name={profile.name}
              email={profile.email}
              image={profile.image}
            />
            <div className="space-y-3 border p-5">
              <Link
                href="/favorites"
                className="flex items-center gap-3 text-xs"
              >
                <Heart className="size-4" />
                {t("favorites")}
                <span className="ms-auto text-muted-foreground">
                  {favorites.length}
                </span>
              </Link>
              <Link
                href="/checkout"
                className="flex items-center gap-3 border-t pt-3 text-xs"
              >
                <Package className="size-4" />
                {t("checkout")}
                <ArrowUpRight className="ms-auto size-3" />
              </Link>
            </div>
            <Button
              asChild
              variant="link"
              className="h-auto gap-2 px-0 text-xs"
            >
              <Link href="/search">
                {t("backToCollection")} <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
          </aside>
          <Tabs
            key={initialTab}
            defaultValue={initialTab}
            className="min-w-0 gap-7"
          >
            <TabsList className="grid h-auto w-full grid-cols-4 rounded-none border-b bg-transparent p-0">
              <TabsTrigger
                value="details"
                className="gap-1 rounded-none border-0 px-1 py-3 text-[10px] data-[state=active]:border-b data-[state=active]:border-primary data-[state=active]:shadow-none sm:gap-1.5 sm:px-3 sm:text-xs"
              >
                <UserRound className="size-3.5" />
                <span>
                  <span className="hidden sm:inline">{t("personal")} </span>
                  {t("details")}
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="address"
                className="gap-1 rounded-none border-0 px-1 py-3 text-[10px] data-[state=active]:border-b data-[state=active]:border-primary data-[state=active]:shadow-none sm:gap-1.5 sm:px-3 sm:text-xs"
              >
                <MapPin className="size-3.5" />
                {t("address")}
              </TabsTrigger>
              <TabsTrigger
                value="orders"
                className="gap-1 rounded-none border-0 px-1 py-3 text-[10px] data-[state=active]:border-b data-[state=active]:border-primary data-[state=active]:shadow-none sm:gap-1.5 sm:px-3 sm:text-xs"
              >
                <Package className="size-3.5" />
                <span>{t("orders")}</span>
              </TabsTrigger>
              <TabsTrigger
                value="password"
                className="gap-1 rounded-none border-0 px-1 py-3 text-[10px] data-[state=active]:border-b data-[state=active]:border-primary data-[state=active]:shadow-none sm:gap-1.5 sm:px-3 sm:text-xs"
              >
                <LockKeyhole className="hidden size-3.5 sm:block" />
                <span>{t("passwordTab")}</span>
              </TabsTrigger>
            </TabsList>
            <TabsContent value="details">
              <div className="border p-6 sm:p-8">
                <SectionTitle variant="compact">
                  {t("detailsTitle")}
                </SectionTitle>
                <Paragraph size="small" muted className="mb-7 mt-3">
                  {t("detailsDescription")}
                </Paragraph>
                <Form {...form}>
                  <form onSubmit={onSubmit} noValidate>
                    <ProfileFields form={form} />
                    <Button
                      type="submit"
                      disabled={saving}
                      className="mt-7 h-11 rounded-none px-6 text-xs"
                    >
                      {saving ? t("saving") : t("saveDetails")}
                    </Button>
                  </form>
                </Form>
              </div>
            </TabsContent>
            <TabsContent value="address">
              <AddressBook cities={cities} governments={governments} />
            </TabsContent>
            <TabsContent value="orders">
              <UserOrders key={profile._id} userId={profile._id ?? ""} />
            </TabsContent>
            <TabsContent value="password">
              <div className="border p-6 sm:p-8">
                <SectionTitle variant="compact">
                  {t("passwordTitle")}
                </SectionTitle>
                <Paragraph size="small" muted className="mb-7 mt-3">
                  {t("passwordDescription")}
                </Paragraph>
                <ChangePasswordForm email={profile.email} />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      )}
    </PageContainer>
  );
}
