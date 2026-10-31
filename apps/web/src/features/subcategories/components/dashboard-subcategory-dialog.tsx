"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Button, Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, Form, FormControl, FormField, FormItem,
  FormLabel, FormMessage, Input, Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui";
import type { components } from "@/lib";
import { useDashboardSubcategoryForm } from "../hooks/use-dashboard-subcategory-form";

type Subcategory = components["schemas"]["SubCategory"];

export function DashboardSubcategoryDialog({ subcategory }: { subcategory?: Subcategory }) {
  const t = useTranslations("subcategories.form");
  const [open, setOpen] = useState(false);
  const { categories, form, onSubmit } = useDashboardSubcategoryForm(subcategory, () => setOpen(false));
  const editing = Boolean(subcategory);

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
                <FormControl><Input {...field} maxLength={32} autoFocus /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="category" render={({ field }) => (
              <FormItem>
                <FormLabel>{t("categoryLabel")}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger><SelectValue placeholder={t("categoryPlaceholder")} /></SelectTrigger></FormControl>
                  <SelectContent>
                    {categories.map((category) => category._id && (
                      <SelectItem key={category._id} value={category._id}>{category.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t("cancel")}</Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? t("submitting") : editing ? t("save") : t("submit")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
