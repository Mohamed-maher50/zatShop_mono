"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { BrandsTable } from "@/components/brands/brands-table";
import { BrandDialog } from "@/components/brands/brand-dialog";

import { DialogTrigger } from "@/components/ui/dialog";
import BrandFiltration from "@/components/brands/BrandFiltration";
import { useTranslations } from "next-intl";

export default function BrandsPage() {
  const t = useTranslations("brands");
  const limit = 10;

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground text-balance">
              {t("title")}
            </h1>
            <p className="text-muted-foreground mt-2 text-sm md:text-base">
              {t("subTitle")}
            </p>
          </div>
          <BrandDialog>
            <DialogTrigger asChild>
              <Button className="w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                {t("addButton")}
              </Button>
            </DialogTrigger>
          </BrandDialog>
        </div>
      </div>
      <BrandFiltration />

      {/* {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : brands.length === 0 ? (
        <div className="text-center py-12 bg-card border border-border rounded-xl">
          <p className="text-muted-foreground">No brands found</p>
        </div>
      ) : (
      )} */}
      <BrandsTable />
    </div>
  );
}
