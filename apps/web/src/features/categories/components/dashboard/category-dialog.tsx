"use client";

import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { CategoryFormValues as categoryFormValues } from "@repo/zod";
import { categorySchema } from "@repo/zod";
import { useCreateCategory, useUpdateCategory } from "@/features/categories";
import type { apiResponse, Category } from "@/features/dashboard/types";
import { toast } from "sonner";
import type { AxiosError, AxiosResponse } from "axios";
import { useRef, type ReactNode } from "react";
import { useTranslations } from "next-intl";

interface BaseCategoryDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}

interface CategoryDialogCreate extends BaseCategoryDialogProps {
  operation?: "create";
  category?: Category;
}

interface CategoryDialogEdit extends BaseCategoryDialogProps {
  operation: "edit";
  category: Category;
}

type CategoryDialogProps = CategoryDialogCreate | CategoryDialogEdit;

const createDefaultValues: Pick<Category, "name"> = {
  name: "",
};

export function CategoryDialog({
  open,
  onOpenChange,
  operation = "create",
  category,
  children,
}: CategoryDialogProps) {
  const t = useTranslations("categories.dialog");
  const closeRef = useRef<HTMLButtonElement>(null);

  const form = useForm<categoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: operation === "edit" ? category : createDefaultValues,
  });
  const mutation = useCreateCategory();
  const successStatus = ({ data }: AxiosResponse<apiResponse<Category>>) => {
    closeRef.current?.click();
    form.reset({
      name: data.data.name,
    });
    return operation === "create"
      ? `${t("addedSuccess")} ${data.data.name} ${t("successfully")}`
      : `${t("updatedSuccess")} ${data.data.name} ${t("successfully")}`;
  };
  const updateMutation = useUpdateCategory();
  const toastErrorStatus = (data: AxiosError) => {
    return data.status === 400 ? t("nameAlreadyUsed") : t("errorOccurred");
  };

  const onSubmit = async (data: categoryFormValues) => {
    if (operation === "create") {
      const request = mutation.mutateAsync(data);
      toast.promise(request, {
        success: successStatus,
        loading: t("pleaseWait"),
        error: toastErrorStatus,
      });
    } else {
      const request = updateMutation.mutateAsync({
        data,
        id: (category as Category)._id,
      });
      toast.promise(request, {
        success: successStatus,
        loading: t("pleaseWait"),
        error: toastErrorStatus,
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {operation === "edit" ? t("editCategory") : t("addNewCategory")}
          </DialogTitle>
          <DialogDescription>
            {operation === "edit"
              ? t("updateDescription")
              : t("createDescription")}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={(event) => void form.handleSubmit(onSubmit)(event)}
            className="space-y-4 mt-4"
          >
            <FormField
              control={form.control}
              name="name"
              rules={{ required: "Category name is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("categoryName")}</FormLabel>
                  <Input {...field} placeholder={t("enterCategoryName")} />
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <DialogClose asChild>
                <Button type="button" variant="outline" ref={closeRef}>
                  {t("cancel")}
                </Button>
              </DialogClose>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending
                  ? t("saving")
                  : operation === "edit"
                    ? t("updateCategory")
                    : t("createCategory")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
      {children}
    </Dialog>
  );
}
