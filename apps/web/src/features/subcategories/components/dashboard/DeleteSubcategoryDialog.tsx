"use client";

import { ReactNode, useRef } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

import { useDeleteSubcategory } from "@/features/subcategories";
import { Subcategory } from "@/features/dashboard/types";

import { toast } from "sonner";
import { useTranslations } from "next-intl";

interface SubcategoryDialogProps {
  subcategory: Subcategory;
  children: ReactNode;
}

export function DeleteSubcategoryDialog({
  children,
  subcategory,
}: SubcategoryDialogProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const t = useTranslations("subcategories.forms.delete");

  const deleteMutation = useDeleteSubcategory();
  const onDeleteSuccess = (subcategory: Subcategory) =>
    t("success", { name: subcategory.name });
  const onDeleteFinally = () => closeRef.current?.click();
  const handleSubmit = () => {
    toast.promise(deleteMutation.mutateAsync(subcategory._id), {
      loading: t("loading", { name: subcategory.name }),
      success: onDeleteSuccess.bind(null, subcategory),
      finally: onDeleteFinally,
      error: t("error"),
    });
  };
  return (
    <Dialog>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {t("description", { name: subcategory.name })}
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end gap-3 pt-4">
          <DialogClose asChild>
            <Button ref={closeRef} type="button" variant="outline">
              {t("cancel")}
            </Button>
          </DialogClose>
          <Button onClick={handleSubmit} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? t("pending") : t("submit")}
          </Button>
        </div>
      </DialogContent>

      {children}
    </Dialog>
  );
}

export default DeleteSubcategoryDialog;
