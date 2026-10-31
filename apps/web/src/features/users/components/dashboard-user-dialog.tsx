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
import { useDashboardUserForm } from "../hooks/use-dashboard-user-form";

type User = components["schemas"]["User"];

export function DashboardUserDialog({ user }: { user?: User }) {
  const t = useTranslations("users.form");
  const roles = useTranslations("users.table");
  const [open, setOpen] = useState(false);
  const { form, onSubmit } = useDashboardUserForm(user, () => setOpen(false));
  const editing = Boolean(user);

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
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? t("editTitle") : t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={onSubmit} className="grid gap-4">
            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem><FormLabel>{t("nameLabel")}</FormLabel>
                <FormControl><Input {...field} autoFocus /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="email" render={({ field }) => (
              <FormItem><FormLabel>{t("emailLabel")}</FormLabel>
                <FormControl><Input {...field} type="email" /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem><FormLabel>{t("phoneLabel")}</FormLabel>
                <FormControl><Input {...field} type="tel" /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="role" render={({ field }) => (
              <FormItem><FormLabel>{t("roleLabel")}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="user">{roles("user")}</SelectItem>
                    <SelectItem value="manager">{roles("manager")}</SelectItem>
                    <SelectItem value="admin">{roles("admin")}</SelectItem>
                  </SelectContent>
                </Select><FormMessage /></FormItem>
            )} />
            {!editing && (
              <>
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem><FormLabel>{t("passwordLabel")}</FormLabel>
                    <FormControl><Input {...field} type="password" autoComplete="new-password" /></FormControl>
                    <FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="passwordConfirm" render={({ field }) => (
                  <FormItem><FormLabel>{t("passwordConfirmLabel")}</FormLabel>
                    <FormControl><Input {...field} type="password" autoComplete="new-password" /></FormControl>
                    <FormMessage /></FormItem>
                )} />
              </>
            )}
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
