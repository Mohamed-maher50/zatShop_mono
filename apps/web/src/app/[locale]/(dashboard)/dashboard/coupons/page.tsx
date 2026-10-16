"use client";

import { Button } from "@/components/ui/button";

import { Plus, Search } from "lucide-react";
import { CouponsTable } from "@/components/coupons/coupons-table";
import { CreateCouponDialog } from "@/components/coupons/CreateCouponDialog";
import { DialogTrigger } from "@/components/ui/dialog";
import CouponFiltration from "@/components/coupons/CouponFiltration";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTranslations } from "next-intl";

export default function CouponsPage() {
  const t = useTranslations("coupons");

  return (
    <div className="p-8 overflow-hidden">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-3xl font-bold text-foreground text-balance">
              {t("title")}
            </h1>
            <p className="text-muted-foreground mt-2">{t("subtitle")}</p>
          </div>
          <CreateCouponDialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                {t("addButton")}
              </Button>
            </DialogTrigger>
          </CreateCouponDialog>
        </div>
      </div>
      <CouponFiltration />
      <ScrollArea className="max-w-full w-full">
        <CouponsTable />
      </ScrollArea>
    </div>
  );
}
