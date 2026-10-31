"use client";

import { useState } from "react";
import { ImagePlus, Pencil, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Button, Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, Form, FormControl, FormField, FormItem,
  FormLabel, FormMessage, Input,
} from "@/components/ui";
import type { components } from "@/lib";
import { useDashboardCategoryForm } from "../hooks/use-dashboard-category-form";

type Category = components["schemas"]["Category"];

export function DashboardCategoryDialog({ category }: { category?: Category }) {
  const t = useTranslations("categories.form");
  const [open, setOpen] = useState(false);
  const { form, onSubmit } = useDashboardCategoryForm(category, () => setOpen(false));
  const editing = Boolean(category);

  function onOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) form.reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Button type="button" size="sm" variant={editing ? "ghost" : "default"}
        aria-label={editing ? t("edit") : undefined} onClick={() => setOpen(true)}>
        {editing ? <Pencil aria-hidden="true" /> : <Plus aria-hidden="true" />}
        {!editing && t("trigger")}
      </Button>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? t("editTitle") : t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={onSubmit} className="grid gap-5">
            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("nameLabel")}</FormLabel>
                <FormControl><Input {...field} value={field.value ?? ""} maxLength={32} autoFocus /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="image" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("imageLabel")}</FormLabel>
                <FormControl><Input name={field.name} ref={field.ref} type="file"
                  accept="image/jpeg,image/png,image/webp" onBlur={field.onBlur}
                  onChange={(event) => field.onChange(event.target.files?.[0])} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            {editing && <p className="text-sm text-muted-foreground">{t("keepImage")}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t("cancel")}</Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                <ImagePlus aria-hidden="true" />
                {form.formState.isSubmitting ? t("submitting") : editing ? t("save") : t("submit")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
