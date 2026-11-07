"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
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
import { deleteGovernmentAction } from "../server/dashboard-government.actions";

type Government = components["schemas"]["Governorate"];

export function DashboardGovernmentDeleteDialog({
  government,
}: {
  government: Government;
}) {
  const t = useTranslations("governments.form");
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const deletion = useMutation({
    mutationFn: async (id: string) => {
      const result = await deleteGovernmentAction(id);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: async (_result, id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["get", "/governments"] }),
        queryClient.invalidateQueries({ queryKey: ["get", "/cities"] }),
        queryClient.invalidateQueries({
          queryKey: ["get", "/governments/{id}", { params: { path: { id } } }],
        }),
      ]);
      setOpen(false);
    },
  });

  function onDelete() {
    toast.promise(deletion.mutateAsync(government._id), {
      loading: t("deleting"),
      success: t("deleteSuccess"),
      error: t("submitError"),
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
