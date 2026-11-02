"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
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
import { apiQuery } from "@/lib";
import type { components } from "@/lib";

type Government = components["schemas"]["Governorate"];

export function DashboardGovernmentDeleteDialog({
  government,
}: {
  government: Government;
}) {
  const t = useTranslations("governments.form");
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const deletion = apiQuery.useMutation("delete", "/governments/{id}");

  async function remove() {
    await deletion.mutateAsync({ params: { path: { id: government._id } } });
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["get", "/cities"] }),
      queryClient.invalidateQueries({ queryKey: ["get", "/governments"] }),
    ]);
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
      <Button
        aria-label={t("delete")}
        size="sm"
        type="button"
        variant="ghost"
        onClick={() => setOpen(true)}
      >
        <Trash2 aria-hidden="true" />
      </Button>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("deleteTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("deleteDescription", { name: government.name })}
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
