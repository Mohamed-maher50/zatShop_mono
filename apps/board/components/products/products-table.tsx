"use client";

import Image from "next/image";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Eye, Trash2 } from "lucide-react";
import { useProductsQuery } from "@/features/products/queries";
import { Product } from "@/types";
import DeleteProductDialog from "./DeleteProductDialog";
import { DialogTrigger } from "../ui/dialog";
import { useSearchParams } from "next/navigation";
import { ProductDialog } from "./product-dialog";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Skeleton } from "../ui/skeleton";
const TABLE_COLUMNS = [
  {
    key: "product",
    localeKey: "product",
    className: "rtl:text-right min-w-50",
  },
  { key: "brand", localeKey: "brand" },
  { key: "category", localeKey: "category" },
  { key: "stock", localeKey: "stock" },
  { key: "sold", localeKey: "sold" },
  { key: "variants", localeKey: "variants" },
  {
    key: "actions",
    localeKey: "actions",
    className: "rtl:text-left text-right",
  },
];
export function CouponsTableSkeleton({ rows = 6 }: { rows: number }) {
  return (
    <TableBody>
      {Array.from({ length: rows }).map((_, i) => (
        <TableRow key={i}>
          {/* Coupon code */}
          <TableCell>
            <div className="flex items-center gap-2">
              <Skeleton className="h-12 w-12 rounded-md" />
              <Skeleton className="h-7 w-28 rounded-md" />
            </div>
          </TableCell>

          {/* Discount */}
          <TableCell>
            <Skeleton className="h-5 w-20" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-20" />
          </TableCell>

          {/* Status badge */}
          <TableCell>
            <Skeleton className="h-6 w-24 rounded-full" />
          </TableCell>

          {/* Expire date */}
          <TableCell>
            <Skeleton className="h-5 w-24" />
          </TableCell>

          {/* Created date */}
          <TableCell>
            <Skeleton className="h-5 w-24" />
          </TableCell>

          {/* Actions */}
          <TableCell>
            <div className="flex justify-end gap-2">
              <Skeleton className="h-8 w-8 rounded-md" />
              <Skeleton className="h-8 w-8 rounded-md" />
            </div>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
}
export function ProductsTable() {
  const searchParams = useSearchParams();
  const t = useTranslations("products");
  const { data: products, isFetching } = useProductsQuery(
    `?limit=10&${searchParams.toString()}`
  );

  if (products?.results === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 text-center">
        <p className="text-muted-foreground">{t("noProductsFound")}</p>
      </div>
    );
  }

  return (
    <>
      <div className=" block  border border-border rounded-xl ">
        <Table className="">
          <TableHeader>
            <TableRow>
              {TABLE_COLUMNS.map((col) => (
                <TableHead
                  key={col.key}
                  className={cn("rtl:text-right", col.className)}
                >
                  {t(col.localeKey)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          {isFetching && <CouponsTableSkeleton rows={TABLE_COLUMNS.length} />}
          <TableBody className="">
            {products?.data.map((product) => (
              <TableRow key={product._id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-muted shrink-0">
                      <Image
                        src={product?.imageCover?.url || "/placeholder.svg"}
                        alt={product.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0  max-w-52">
                      <p className="font-medium line-clamp-2 text-wrap text-ellipsis text-foreground truncate">
                        {product.title}
                      </p>
                      <p className="text-sm text-muted-foreground truncate">
                        {product.slug}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="relative h-6 w-6 shrink-0">
                      <Image
                        src={product.brand.image || "/placeholder.svg"}
                        alt={product.brand.name}
                        fill
                        className="object-contain"
                      />
                    </div>
                    <span className="text-sm">{product.brand.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{product.category.name}</Badge>
                </TableCell>

                <TableCell>
                  <Badge
                    variant={
                      product.TotalStock === 0
                        ? "destructive"
                        : product.TotalStock < 50
                          ? "secondary"
                          : "default"
                    }
                  >
                    {product.TotalStock === 0
                      ? t("outOfStock")
                      : +product.TotalStock < 50
                        ? `${t("lowStock")}: ${product.TotalStock}`
                        : product.TotalStock}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">
                    {product.TotalSold}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">
                    {product.variants.length > 0
                      ? `${product.variants.length} ${t("variantsCount")}`
                      : t("noVariants")}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    <ProductDialog viewMode product={product}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                    </ProductDialog>

                    <ProductDialog product={product}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                    </ProductDialog>
                    <DeleteProductDialog product={product}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </DialogTrigger>
                    </DeleteProductDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
