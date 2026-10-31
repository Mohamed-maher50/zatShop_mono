"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, Button,
} from "@/components/ui";
import { useAccessToken } from "@/features/auth";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";

type Order = components["schemas"]["Order"];

export function DashboardOrderActions({ order }: { order: Order }) {
  const t = useTranslations("orders.actions");
  const [action, setAction] = useState<"pay" | "deliver" | null>(null);
  const { accessToken } = useAccessToken();
  const queryClient = useQueryClient();
  const payOrder = apiQuery.useMutation("patch", "/orders/{id}/pay");
  const deliverOrder = apiQuery.useMutation("patch", "/orders/{id}/deliver");
  const pending = payOrder.isPending || deliverOrder.isPending;

  async function update() {
    if (!accessToken) throw new Error(t("authenticationRequired"));
    if (!order._id || !action) throw new Error(t("submitError"));
    const request = {
      headers: { Authorization: `Bearer ${accessToken}` },
      params: { path: { id: order._id } },
    };
    if (action === "pay") await payOrder.mutateAsync(request);
    else await deliverOrder.mutateAsync(request);
    await queryClient.invalidateQueries({ queryKey: ["get", "/orders"] });
    setAction(null);
  }

  return (
    <div className="flex flex-wrap gap-1">
      {!order.isPaid && <Button size="sm" variant="outline" type="button"
        onClick={() => setAction("pay")}>{t("markPaid")}</Button>}
      {!order.isDelivered && <Button size="sm" variant="outline" type="button"
        onClick={() => setAction("deliver")}>{t("markDelivered")}</Button>}
      <AlertDialog open={Boolean(action)} onOpenChange={(open) => { if (!open) setAction(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{action === "pay" ? t("payTitle") : t("deliverTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("description", { order: order.publicId ?? order._id ?? "" })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction disabled={pending} onClick={(event) => {
              event.preventDefault();
              toast.promise(update(), {
                loading: t("submitting"),
                success: t("success"),
                error: (error) => error.message ?? t("submitError"),
              });
            }}>{t("confirm")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
