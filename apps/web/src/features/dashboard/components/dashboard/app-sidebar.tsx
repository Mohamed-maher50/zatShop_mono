"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  FolderTree,
  Tag,
  Ticket,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useTranslations } from "next-intl";
import { signOut, useSession } from "next-auth/react";
import { Badge } from "@/components/ui/badge";
import LanguagesDropdown from "../LanuageDropdown";

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    locale: "dashboard",
  },
  {
    name: "Products",
    href: "/dashboard/products",
    icon: Package,
    locale: "products",
  },
  {
    name: "Orders",
    href: "/dashboard/orders",
    icon: ShoppingCart,
    locale: "orders",
  },
  { name: "Users", href: "/dashboard/users", icon: Users, locale: "users" },
  {
    name: "Categories",
    href: "/dashboard/categories",
    icon: FolderTree,
    locale: "categories",
  },
  { name: "Brands", href: "/dashboard/brands", icon: Tag, locale: "brands" },
  {
    name: "Coupons",
    href: "/dashboard/coupons",
    icon: Ticket,
    locale: "coupons",
  },
];

function SidebarContent() {
  const pathname = usePathname();
  const t = useTranslations("common.sidebar");
  const session = useSession();
  return (
    <>
      <div className="p-6 border-b border-border">
        <h1 className="text-xl font-semibold text-foreground">{t("name")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("subtitle")}</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <item.icon className="h-5 w-5" />
              {t(item.locale)}
            </Link>
          );
        })}
      </nav>
      <LanguagesDropdown />
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-sm uppercase font-medium text-primary">
              {session.data?.user.name.split(" ")[0][0]}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {session.data?.user.name}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {session.data?.user.email}
            </p>
          </div>
          <Badge variant={"outline"}>{session.data?.user.role}</Badge>
        </div>
      </div>
    </>
  );
}

export function AppSidebar() {
  const [open, setOpen] = useState(false);
  const t = useTranslations("common");
  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden fixed top-4 left-4 z-50 bg-background border border-border"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <aside className="w-full h-full bg-card flex flex-col">
            <SidebarContent />
          </aside>
        </SheetContent>
      </Sheet>

      <aside className="hidden  gap-2 lg:flex w-64 border-r border-border bg-card flex-col">
        <SidebarContent />
        <Button
          className="m-2"
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
        >
          {t("logout")}
        </Button>
      </aside>
    </>
  );
}
