"use client";

import { useTranslations } from "next-intl";
import { lazy, Suspense } from "react";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { apiQuery } from "@/lib";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWishlist } from "@/features/wishlist";
import { ProfileSummaryCard } from "../components/profile-summary-card";
import type { CityOption } from "@/features/cities";
import type { GovernmentOption } from "@/features/governments";

const profileTabs = ["details", "address", "orders", "password"] as const;
const Details = lazy(() =>
  import("../components/profile-details-section").then((module) => ({
    default: module.ProfileDetailsSection,
  })),
);
const AddressBook = lazy(() =>
  import("../components/address-book").then((module) => ({
    default: module.AddressBook,
  })),
);
const UserOrders = lazy(() =>
  import("../components/user-orders").then((module) => ({
    default: module.UserOrders,
  })),
);
const ChangePasswordForm = lazy(() =>
  import("../components/change-password-form").then((module) => ({
    default: module.ChangePasswordForm,
  })),
);

export function ProfileView({
  cities,
  governments,
}: {
  cities: CityOption[];
  governments: GovernmentOption[];
}) {
  const t = useTranslations("account.profile");
  const [activeTab, setActiveTab] = useQueryState(
    "tab",
    parseAsStringLiteral(profileTabs).withDefault("details").withOptions({
      history: "push",
      shallow: true,
      scroll: false,
      clearOnDefault: false,
    }),
  );
  const profileQuery = apiQuery.useQuery("get", "/users/getMe", undefined, {
    staleTime: 60_000,
  });
  const profile = profileQuery.data?.data;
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
            value={activeTab}
            onValueChange={(value) => {
              const tab = profileTabs.find((item) => item === value);
              if (tab) void setActiveTab(tab);
            }}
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
              <Suspense
                fallback={
                  <p role="status" className="py-8">
                    {t("loading")}
                  </p>
                }
              >
                <Details />
              </Suspense>
            </TabsContent>
            <TabsContent value="address">
              <Suspense
                fallback={
                  <p role="status" className="py-8">
                    {t("loading")}
                  </p>
                }
              >
                <AddressBook cities={cities} governments={governments} />
              </Suspense>
            </TabsContent>
            <TabsContent value="orders">
              <Suspense
                fallback={
                  <p role="status" className="py-8">
                    {t("loading")}
                  </p>
                }
              >
                <UserOrders key={profile._id} userId={profile._id ?? ""} />
              </Suspense>
            </TabsContent>
            <TabsContent value="password">
              <div className="border p-6 sm:p-8">
                <SectionTitle variant="compact">
                  {t("passwordTitle")}
                </SectionTitle>
                <Paragraph size="small" muted className="mb-7 mt-3">
                  {t("passwordDescription")}
                </Paragraph>
                <Suspense
                  fallback={
                    <p role="status" className="py-8">
                      {t("loading")}
                    </p>
                  }
                >
                  <ChangePasswordForm email={profile.email} />
                </Suspense>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      )}
    </PageContainer>
  );
}
