"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from "@/components/ui";
import type { components } from "@/lib";
import { useDashboardGovernmentForm } from "../hooks/use-dashboard-government-form";

type Government = components["schemas"]["Governorate"];

export function DashboardGovernmentDialog({
  government,
}: {
  government?: Government;
}) {
  const t = useTranslations("governments.form");
  const [open, setOpen] = useState(false);
  const { form, onSubmit } = useDashboardGovernmentForm(government, () =>
    setOpen(false),
  );
  const editing = Boolean(government);

  function onOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) form.reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Button
        aria-label={editing ? t("edit") : undefined}
        size="sm"
        type="button"
        variant={editing ? "ghost" : "default"}
        onClick={() => setOpen(true)}
      >
        {editing ? <Pencil aria-hidden="true" /> : <Plus aria-hidden="true" />}
        {!editing && t("trigger")}
      </Button>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? t("editTitle") : t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form className="grid gap-5" onSubmit={onSubmit}>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("nameLabel")}</FormLabel>
                  <FormControl>
                    <Input {...field} autoFocus maxLength={32} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("codeLabel")}</FormLabel>
                  <FormControl>
                    <Input {...field} maxLength={32} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="shappingPrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("shippingPriceLabel")}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      min={5}
                      type="number"
                      onChange={(event) =>
                        field.onChange(event.target.valueAsNumber)
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                {t("cancel")}
              </Button>
              <Button disabled={form.formState.isSubmitting} type="submit">
                {form.formState.isSubmitting
                  ? t("submitting")
                  : editing
                    ? t("save")
                    : t("submit")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
