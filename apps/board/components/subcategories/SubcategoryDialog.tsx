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
import { Input } from "@/components/ui/input";

import {
  useCreateSubcategory,
  useUpdateSubcategory,
} from "@/features/subcategories/mutations";
import { Category, Subcategory } from "@/types";
import {
  Form,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { useForm } from "react-hook-form";
import {
  subcategoryFormValues,
  subcategorySchema,
} from "@/lib/zod/subcategoriesSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

interface SubcategoryDialogProps {
  subcategory?: Subcategory | null;
  category: Category;
  children: ReactNode;
}

export function SubcategoryDialog({
  children,
  category,
  subcategory,
}: SubcategoryDialogProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const t = useTranslations("subcategories.dialog");
  const form = useForm<subcategoryFormValues>({
    resolver: zodResolver(subcategorySchema),
    defaultValues: subcategory
      ? {
          category: category?._id,
          name: subcategory.name,
        }
      : {
          category: category?._id,
          name: "",
        },
  });
  const createMutation = useCreateSubcategory();
  const updateMutation = useUpdateSubcategory();
  const onCreateSuccess = (data: subcategoryFormValues) =>
    `${t("successfullyCreate")} ${data.name} ${t("successfully")}`;

  const onUpdateSuccess = (data: subcategoryFormValues) =>
    `${t("successfullyUpdate")} ${data.name} ${t("successfully")}`;

  const onUpdateFinally = () => closeRef.current?.click();

  const onCreateFinally = () => {
    closeRef.current?.click();
    form.reset({});
  };
  const handleSubmit = (data: subcategoryFormValues) => {
    const mutation = subcategory
      ? updateMutation.mutateAsync({ id: subcategory._id, data })
      : createMutation.mutateAsync(data);

    const loadingMessage = !subcategory
      ? `${t("waitCreating")} ${data.name} ${t("creating")}`
      : `${t("waitUpdating")} ${data.name} ${t("updating")}`;

    const onFinally = subcategory ? onUpdateFinally : onCreateFinally;
    const onSuccess = subcategory ? onUpdateSuccess : onCreateSuccess;
    toast.promise(mutation, {
      loading: loadingMessage,
      success: onSuccess.bind(null, data),
      finally: onFinally,
      error: t("errorDuringCreate"),
    });
  };
  return (
    <Dialog>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {subcategory ? t("editCategory") : t("addNewCategory")}
          </DialogTitle>
          <DialogDescription>
            {subcategory
              ? t("updateDescription")
              : t("createDescription")}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4 mt-4"
          >
            <FormField
              control={form.control}
              name="name"
              rules={{ required: "Category name is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("subcategoryName")}</FormLabel>
                  <Input {...field} placeholder={t("enterCategoryName")} />
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              defaultValue={category?._id}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>{t("parentCategory")}</FormLabel>
                  <Input disabled defaultValue={category?.name} />
                  <FormDescription>
                    {t("selectParentCategory")}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <DialogClose asChild>
                <Button ref={closeRef} type="button" variant="outline">
                  {t("cancel")}
                </Button>
              </DialogClose>
              <Button
                type="submit"
                disabled={
                  subcategory
                    ? updateMutation.isPending
                    : createMutation.isPending
                }
              >
                {updateMutation.isPending || createMutation.isPending
                  ? t("saving")
                  : subcategory
                    ? t("updateSubcategory")
                    : t("createSubcategory")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
      {children}
    </Dialog>
  );
}
