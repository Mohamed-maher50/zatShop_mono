"use client";

import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, Button,
} from "@/components/ui";
import { useAccessToken } from "@/features/auth";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";

type Product = components["schemas"]["Product"];

export function DashboardProductActions({ product }: { product: Product }) {
  const t = useTranslations("products.form");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const { accessToken } = useAccessToken();
  const queryClient = useQueryClient();
  const deletion = apiQuery.useMutation("delete", "/products/{id}");

  async function remove() {
    if (!accessToken) throw new Error(t("authenticationRequired"));
    if (!product._id) throw new Error(t("submitError"));
    await deletion.mutateAsync({
      headers: { Authorization: `Bearer ${accessToken}` },
      params: { path: { id: product._id } },
    });
    await queryClient.invalidateQueries({ queryKey: ["get", "/products"] });
    setOpen(false);
  }

  return (
    <div className="flex items-center gap-1">
      {product._id && <Button type="button" size="sm" variant="ghost" asChild>
        <Link href={`/${locale}/dashboard/products/${product._id}/edit`} aria-label={t("edit")}>
          <Pencil aria-hidden="true" />
        </Link>
      </Button>}
      <AlertDialog open={open} onOpenChange={setOpen}>
        <Button type="button" size="sm" variant="ghost" aria-label={t("delete")}
          onClick={() => setOpen(true)}><Trash2 aria-hidden="true" /></Button>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("deleteDescription", { name: product.title })}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletion.isPending}>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction disabled={deletion.isPending} onClick={(event) => {
              event.preventDefault();
              toast.promise(remove(), {
                loading: t("deleting"),
                success: t("deleteSuccess"),
                error: (error) => error.message ?? t("submitError"),
              });
            }}>{t("delete")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
