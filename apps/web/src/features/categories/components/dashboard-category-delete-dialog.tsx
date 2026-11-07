"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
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

import { deleteCategoryAction } from "../server/category.actions";

type Category = components["schemas"]["Category"];

export function DashboardCategoryDeleteDialog({
  category,
}: {
  category: Category;
}) {
  const t = useTranslations("categories.form");
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const deletion = useMutation({
    mutationFn: async (id: string | undefined) => {
      const result = await deleteCategoryAction(id);
      if (!result.ok) throw new Error(t("submitError"));
    },
    onSuccess: async (_result, id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["get", "/categories"] }),
        queryClient.invalidateQueries({
          queryKey: ["get", "/categories/{id}", { params: { path: { id } } }],
        }),
        queryClient.invalidateQueries({ queryKey: ["get", "/subcategories"] }),
        queryClient.invalidateQueries({ queryKey: ["get", "/products"] }),
        queryClient.invalidateQueries({ queryKey: ["get", "/products/{id}"] }),
      ]);
      setOpen(false);
    },
  });

  if (session?.user.role !== "admin") return null;

  function onDelete() {
    toast.promise(deletion.mutateAsync(category._id), {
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
            {t("deleteDescription", { name: category.name })}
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
