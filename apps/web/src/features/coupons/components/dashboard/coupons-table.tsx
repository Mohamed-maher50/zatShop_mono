"use client";

import { useState } from "react";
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
import { Edit, Trash2, Copy, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import DeleteCouponsDialog from "./DeleteCouponsDialog";
import { Coupon } from "@/features/dashboard/types";
import { DialogTrigger } from "@/components/ui/dialog";
import { useCouponsQuery } from "@/features/coupons";
import { CreateCouponDialog } from "./CreateCouponDialog";
import { useSearchParams } from "next/navigation";

import { toast as toastSonner } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslations } from "next-intl";
interface CouponsTableSkeletonProps {
  rows?: number;
}
export function CouponsTableSkeleton({ rows = 6 }: CouponsTableSkeletonProps) {
  return (
    <Table>
      <TableBody>
        {Array.from({ length: rows }).map((_, i) => (
          <TableRow key={i}>
            {/* Coupon code */}
            <TableCell>
              <div className="flex items-center gap-2">
                <Skeleton className="h-7 w-28 rounded-md" />
                <Skeleton className="h-7 w-7 rounded-md" />
              </div>
            </TableCell>

            {/* Discount */}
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
    </Table>
  );
}
export function CouponsTable() {
  const t = useTranslations("coupons.table");
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { data, isFetching } = useCouponsQuery(
    `?limit=10&${searchParams.toString()}`,
  );

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    toastSonner.success(t("copiedToClipboard", { code }));
    toast({
      title: t("copied"),
      description: t("copiedToClipboard", { code }),
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const isExpired = (dateString: string) => {
    return new Date(dateString) < new Date();
  };

  const getStatusBadge = (coupon: Coupon) => {
    if (isExpired(coupon.expire)) {
      return (
        <Badge variant="secondary" className="gap-1">
          <Clock className="h-3 w-3" />
          {t("expired")}
        </Badge>
      );
    }
    if (!coupon.active) {
      return (
        <Badge variant="secondary" className="gap-1">
          <XCircle className="h-3 w-3" />
          {t("inactive")}
        </Badge>
      );
    }
    return (
      <Badge variant="default" className="gap-1">
        <CheckCircle2 className="h-3 w-3" />
        {t("active")}
      </Badge>
    );
  };
  const notFoundMessage = searchParams.toString()
    ? t("noCouponsFound")
    : t("notFoundAny");

  if (!isFetching && data?.results === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 text-center">
        <p className="text-muted-foreground">{notFoundMessage}</p>
      </div>
    );
  }
  if (isFetching) return <CouponsTableSkeleton />;
  return (
    <div className=" w-full rounded-md border overflow-x-auto">
      <Table className="relative">
        <TableHeader>
          <TableRow>
            <TableHead className="text-start">{t("couponCode")}</TableHead>
            <TableHead className="text-start">{t("discount")}</TableHead>
            <TableHead className="text-start">{t("status")}</TableHead>
            <TableHead className="text-start">{t("expires")}</TableHead>
            <TableHead className="text-start">{t("created")}</TableHead>
            <TableHead className="text-right">{t("actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.data.map((coupon) => (
            <TableRow key={coupon._id}>
              <TableCell className="">
                <div className="flex items-center gap-2">
                  <code className="px-3  py-1.5 bg-muted rounded-md font-mono font-semibold text-sm">
                    {coupon.name}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy(coupon.name)}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </TableCell>
              <TableCell>
                <span className="font-semibold text-foreground">
                  {coupon.discount}
                  {t("percentOff")}
                </span>
              </TableCell>
              <TableCell>{getStatusBadge(coupon)}</TableCell>
              <TableCell>
                <span
                  className={`text-sm ${isExpired(coupon.expire) ? "text-destructive font-medium" : "text-muted-foreground"}`}
                >
                  {formatDate(coupon.expire)}
                </span>
              </TableCell>
              <TableCell>
                <span className="text-sm text-muted-foreground">
                  {formatDate(coupon.createdAt)}
                </span>
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-2">
                  <CreateCouponDialog coupon={coupon}>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                  </CreateCouponDialog>

                  <DeleteCouponsDialog coupon={coupon}>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </DialogTrigger>
                  </DeleteCouponsDialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
