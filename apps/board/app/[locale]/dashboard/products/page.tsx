"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ProductsTable } from "@/components/products/products-table";
import { ProductDialog } from "@/components/products/product-dialog";
import ProductsFiltration from "@/components/products/ProductsFiltration";
import { DialogTrigger } from "@/components/ui/dialog";
import { useTranslations } from "next-intl";

export default function ProductsPage() {
  const t = useTranslations("products");
  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground text-balance">
              {t("products")}
            </h1>
            <p className="text-muted-foreground mt-2 text-sm md:text-base">
              {t("subtitle")}
            </p>
          </div>
          <ProductDialog>
            <DialogTrigger asChild>
              <Button className="w-full  flex rtl:flex-row-reverse  sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                {t("addButton")}
              </Button>
            </DialogTrigger>
          </ProductDialog>
        </div>
      </div>

      <ProductsFiltration />

      <ProductsTable />
    </div>
  );
}
