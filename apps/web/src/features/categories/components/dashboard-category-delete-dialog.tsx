"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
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

type Category = components["schemas"]["Category"];

export function DashboardCategoryDeleteDialog({ category }: { category: Category }) {
  const t = useTranslations("categories.form");
  const [open, setOpen] = useState(false);
  const { accessToken } = useAccessToken();
  const queryClient = useQueryClient();
  const deletion = apiQuery.useMutation("delete", "/categories/{id}");

  async function remove() {
    if (!accessToken) throw new Error(t("authenticationRequired"));
    if (!category._id) throw new Error(t("submitError"));
    await deletion.mutateAsync({
      headers: { Authorization: `Bearer ${accessToken}` },
      params: { path: { id: category._id } },
    });
    await queryClient.invalidateQueries({ queryKey: ["get", "/categories"] });
    setOpen(false);
  }

  function onDelete() {
    toast.promise(remove(), {
      loading: t("deleting"),
      success: t("deleteSuccess"),
      error: (error) => error.message ?? t("submitError"),
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Button type="button" size="sm" variant="ghost" aria-label={t("delete")}
        onClick={() => setOpen(true)}>
        <Trash2 aria-hidden="true" />
      </Button>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("deleteTitle")}</AlertDialogTitle>
          <AlertDialogDescription>{t("deleteDescription", { name: category.name })}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deletion.isPending}>{t("cancel")}</AlertDialogCancel>
          <AlertDialogAction disabled={deletion.isPending} onClick={(event) => {
            event.preventDefault();
            onDelete();
          }}>{t("delete")}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
