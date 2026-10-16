"use client";
import { Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Category } from "@/features/dashboard/types";
import { useDeleteCategory } from "@/features/categories";
import { toast } from "sonner";
import { useRef } from "react";
import { useTranslations } from "next-intl";

const CategoryDeleteDialog = ({ category }: { category: Category }) => {
  const t = useTranslations("categories.deleteDialog");
  const mutation = useDeleteCategory();
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const deleteCategoryHandler = () => {
    const request = mutation.mutateAsync(category._id);
    toast.promise(request, {
      loading: t("waiting"),
      success: () => {
        cancelButtonRef.current?.click();
        return t("success");
      },
      error: t("error"),
    });
  };

  return (
    <Dialog>
      <DialogContent>
        <DialogTitle>
          {t("title")} {category.name}
        </DialogTitle>
        <DialogFooter>
          <DialogClose asChild ref={cancelButtonRef}>
            <Button>{t("no")}</Button>
          </DialogClose>
          <Button variant={"destructive"} onClick={deleteCategoryHandler}>
            {t("yes")}
          </Button>
        </DialogFooter>
      </DialogContent>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Trash2Icon className="h-4 w-4 text-destructive" />
        </Button>
      </DialogTrigger>
    </Dialog>
  );
};

export default CategoryDeleteDialog;
