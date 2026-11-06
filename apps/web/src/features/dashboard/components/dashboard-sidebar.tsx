"use client";

import { useState } from "react";
import { getPathname, Link, usePathname } from "@/lib/navigation";
import { useLocale, useTranslations } from "next-intl";
import { signOut, useSession } from "next-auth/react";
import {
  ChevronDown,
  ChevronsUpDown,
  Building2,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Package,
  Shapes,
  Tags,
  ShoppingBag,
  TicketPercent,
  Users,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

export function DashboardSidebar() {
  const locale = useLocale();
  const t = useTranslations();
  const pathname = usePathname();
  const { data: session } = useSession();
  const { setOpenMobile, state, toggleSidebar } = useSidebar();
  const base = "/dashboard";
  const catalog = [
    { path: "products", label: t("products.products"), icon: Package },
    { path: "categories", label: t("categories.title"), icon: Shapes },
    { path: "brands", label: t("brands.title"), icon: Tags },
  ];
  const management = [
    { path: "orders", label: t("orders.title"), icon: ShoppingBag },
    { path: "coupons", label: t("coupons.title"), icon: TicketPercent },
    {
      path: "governments",
      label: t("dashboard.navigation.governments"),
      icon: Building2,
    },
    {
      path: "cities",
      label: t("dashboard.navigation.cities"),
      icon: MapPinned,
    },
    { path: "users", label: t("users.title"), icon: Users },
  ];
  const catalogActive = catalog.some(({ path }) =>
    pathname.startsWith(`${base}/${path}`),
  );
  const [catalogOpen, setCatalogOpen] = useState(catalogActive);
  const name =
    session?.user?.name ||
    session?.user?.email ||
    t("dashboard.navigation.account");

  function closeMobile() {
    setOpenMobile(false);
  }

  return (
    <Sidebar side={locale === "ar" ? "right" : "left"} collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border px-3 py-3 group-data-[collapsible=icon]:px-2">
        <div className="flex min-h-9 items-center justify-between gap-2">
          <Link
            href={base}
            onClick={closeMobile}
            aria-label="zat"
            className="flex min-w-0 items-center gap-2 rounded-md px-1 text-lg font-semibold tracking-[-0.1em] text-sidebar-foreground outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:hidden"
          >
            zat<span className="text-sidebar-foreground/60">.</span>
          </Link>
          <SidebarTrigger
            className="shrink-0"
            aria-label={t("dashboard.navigation.toggle")}
          />
        </div>
      </SidebarHeader>
      <SidebarContent className="py-3">
        <nav aria-label={t("dashboard.navigation.main")}>
          <SidebarGroup>
            <SidebarGroupLabel>
              {t("dashboard.navigation.workspace")}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    tooltip={t("dashboard.name")}
                    isActive={pathname === base}
                    className="data-[active=true]:text-sidebar-primary"
                  >
                    <Link
                      href={base}
                      onClick={closeMobile}
                      aria-current={pathname === base ? "page" : undefined}
                    >
                      <LayoutDashboard aria-hidden="true" />
                      <span>{t("dashboard.name")}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <Collapsible
                  asChild
                  open={catalogOpen}
                  onOpenChange={setCatalogOpen}
                >
                  <SidebarMenuItem>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton
                            isActive={catalogActive}
                            onClick={() => {
                              if (state === "collapsed") toggleSidebar();
                            }}
                            className="data-[active=true]:text-sidebar-primary"
                          >
                            <Package aria-hidden="true" />
                            <span>{t("dashboard.navigation.catalog")}</span>
                            <ChevronDown
                              aria-hidden="true"
                              className={`ms-auto transition-transform group-data-[collapsible=icon]:hidden ${catalogOpen ? "rotate-180" : ""}`}
                            />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                      </TooltipTrigger>
                      <TooltipContent
                        side={locale === "ar" ? "left" : "right"}
                        hidden={state !== "collapsed"}
                      >
                        {t("dashboard.navigation.catalog")}
                      </TooltipContent>
                    </Tooltip>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {catalog.map(({ path, label, icon: Icon }) => {
                          const active = pathname.startsWith(`${base}/${path}`);
                          return (
                            <SidebarMenuSubItem key={path}>
                              <SidebarMenuSubButton
                                asChild
                                isActive={active}
                                className="data-[active=true]:text-sidebar-primary"
                              >
                                <Link
                                  href={`${base}/${path}`}
                                  onClick={closeMobile}
                                  aria-current={active ? "page" : undefined}
                                >
                                  <Icon aria-hidden="true" />
                                  <span>{label}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          );
                        })}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>
              {t("dashboard.navigation.management")}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {management.map(({ path, label, icon: Icon }) => {
                  const active = pathname.startsWith(`${base}/${path}`);
                  return (
                    <SidebarMenuItem key={path}>
                      <SidebarMenuButton
                        asChild
                        tooltip={label}
                        isActive={active}
                        className="data-[active=true]:text-sidebar-primary"
                      >
                        <Link
                          href={`${base}/${path}`}
                          onClick={closeMobile}
                          aria-current={active ? "page" : undefined}
                        >
                          <Icon aria-hidden="true" />
                          <span>{label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </nav>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              tooltip={name}
              className="h-11 focus-visible:ring-2"
            >
              <Avatar className="size-7">
                {session?.user?.image && (
                  <AvatarImage src={session.user.image} alt="" />
                )}
                <AvatarFallback className="bg-sidebar-accent text-xs text-sidebar-accent-foreground">
                  {name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1 truncate text-start font-medium">
                {name}
              </span>
              <ChevronsUpDown
                aria-hidden="true"
                className="ms-auto size-4 text-sidebar-foreground/60"
              />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={locale === "ar" ? "left" : "right"}
            align="end"
            className="min-w-48"
          >
            <DropdownMenuItem
              onSelect={() => signOut({ callbackUrl: getPathname({ href: "/auth/login", locale }) })}
            >
              <LogOut aria-hidden="true" />
              {t("dashboard.navigation.signOut")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
