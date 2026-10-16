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
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";

import { useSearchParams } from "next/navigation";
import { useBrandsQuery } from "@/features/brands";
import DeleteBrandDialog from "./DeleteBrandDialog";
import { DialogTrigger } from "@/components/ui/dialog";
import { BrandDialog } from "./brand-dialog";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
export function BrandTableSkeleton() {
  return (
    <TableBody className="w-full">
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i}>
          {/* Coupon code */}

          {/* Discount */}
          <TableCell>
            <div className="flex items-center gap-2">
              <Skeleton className="h-12 w-12 rounded-md" />
              <Skeleton className="h-7 w-28 rounded-md" />
            </div>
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
export function BrandsTable() {
  const t = useTranslations("brands.table");
  const searchParams = useSearchParams();
  const { isFetching, data, isError } = useBrandsQuery(
    `?limit=10&${searchParams.toString()}`,
  );

  const notFoundMessage = searchParams.toString()
    ? t("noBrandsFound")
    : t("notFoundAny");

  if (!isFetching && data?.results === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 text-center">
        <p className="text-muted-foreground">{notFoundMessage}</p>
      </div>
    );
  }

  return (
    <>
      <div className=" bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-start">{t("brand")}</TableHead>
                <TableHead className="text-start">{t("created")}</TableHead>
                <TableHead className="text-end">{t("actions")}</TableHead>
              </TableRow>
            </TableHeader>
            {isFetching && <BrandTableSkeleton />}
            <TableBody>
              {data?.data.map((brand) => (
                <TableRow key={brand._id}>
                  <TableCell>
                    <div className="flex items-center gap-4">
                      <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-muted border border-border flex items-center justify-center p-2">
                        <Image
                          src={brand.image || "/placeholder.svg"}
                          alt={brand.name}
                          fill
                          className="object-contain"
                        />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {brand.name}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {formatDate(brand.createdAt)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <BrandDialog brand={brand}>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                      </BrandDialog>
                      <DeleteBrandDialog brand={brand}>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </DialogTrigger>
                      </DeleteBrandDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  );
}
