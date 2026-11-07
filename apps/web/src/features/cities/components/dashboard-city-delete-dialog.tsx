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

import { deleteCityAction } from "../server/dashboard-city.actions";

type City = components["schemas"]["City"];

export function DashboardCityDeleteDialog({ city }: { city: City }) {
  const t = useTranslations("cities.form");
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const deletion = useMutation({
    mutationFn: async (id: string | undefined) => {
      const result = await deleteCityAction(id);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: async (_result, id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["get", "/cities"] }),
        queryClient.invalidateQueries({
          queryKey: ["get", "/cities/{id}", { params: { path: { id } } }],
        }),
      ]);
      setOpen(false);
    },
  });

  function onDelete() {
    toast.promise(deletion.mutateAsync(city._id), {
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
            {t("deleteDescription", { name: city.name })}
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
