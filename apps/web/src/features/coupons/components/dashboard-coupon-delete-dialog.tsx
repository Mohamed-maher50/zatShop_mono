"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
} from "@/components/ui";
import type { components } from "@/lib";

import { deleteCouponAction } from "../server/dashboard-coupon.actions";

type Coupon = components["schemas"]["Coupon"];

export function DashboardCouponDeleteDialog({ coupon }: { coupon: Coupon }) {
  const t = useTranslations("coupons.form");
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const deletion = useMutation({
    mutationFn: async (id: string | undefined) => {
      const result = await deleteCouponAction(id);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: async (_result, id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["get", "/coupons"] }),
        queryClient.invalidateQueries({
          queryKey: ["get", "/coupons/{id}", { params: { path: { id } } }],
        }),
      ]);
      setOpen(false);
    },
  });

  function onDelete() {
    toast.promise(deletion.mutateAsync(coupon._id), {
      loading: t("deleting"),
      success: t("deleteSuccess"),
      error: t("submitError"),
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        aria-label={t("delete")}
        onClick={() => setOpen(true)}
      >
        <Trash2 aria-hidden="true" />
      </Button>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("deleteTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("deleteDescription", { name: coupon.name })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deletion.isPending}>
            {t("cancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={deletion.isPending}
            onClick={(event) => {
              event.preventDefault();
              onDelete();
            }}
          >
            {t("delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
