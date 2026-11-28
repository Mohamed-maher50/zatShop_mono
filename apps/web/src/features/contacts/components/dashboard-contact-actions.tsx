"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@/components/ui";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import { useDashboardContactForm } from "../hooks/use-dashboard-contact-form";

type Contact = components["schemas"]["Contact"];

export function DashboardContactActions({
  contact,
  onStatusChange,
}: {
  contact: Contact;
  onStatusChange?: (id: string, status: Contact["status"] | null) => void;
}) {
  const t = useTranslations("contacts.form");
  const subjects = useTranslations("contacts.table");
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [optimisticStatus, setOptimisticStatus] = useState<
    Contact["status"] | null
  >(null);
  const displayedStatus = optimisticStatus ?? contact.status;
  const { form, onSubmit } = useDashboardContactForm(contact, () =>
    setEditOpen(false),
  );
  const queryClient = useQueryClient();
  const statusMutation = apiQuery.useMutation(
    "patch",
    "/contacts/{id}/toggle-status",
  );
  const deletion = apiQuery.useMutation("delete", "/contacts/{id}");

  async function changeStatus() {
    if (!contact._id) throw new Error(t("submitError"));
    const status = contact.status === "open" ? "closed" : "open";
    setOptimisticStatus(status);
    onStatusChange?.(contact._id, status);
    try {
      await statusMutation.mutateAsync({
        body: { status },
        params: { path: { id: contact._id } },
      });
      await queryClient.invalidateQueries({ queryKey: ["get", "/contacts"] });
    } finally {
      setOptimisticStatus(null);
      onStatusChange?.(contact._id, null);
    }
  }

  async function remove() {
    if (!contact._id) throw new Error(t("submitError"));
    await deletion.mutateAsync({
      params: { path: { id: contact._id } },
    });
    await queryClient.invalidateQueries({ queryKey: ["get", "/contacts"] });
    setDeleteOpen(false);
  }

  return (
    <div className="flex flex-wrap items-center gap-1">
      <Dialog
        open={editOpen}
        onOpenChange={(open) => {
          setEditOpen(open);
          if (!open) form.reset();
        }}
      >
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-label={t("edit")}
          onClick={() => setEditOpen(true)}
        >
          <Pencil aria-hidden="true" />
        </Button>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("editTitle")}</DialogTitle>
            <DialogDescription>{t("description")}</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={onSubmit} className="grid gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("nameLabel")}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("emailLabel")}</FormLabel>
                    <FormControl>
                      <Input {...field} type="email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("subjectLabel")}</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {(
                          [
                            "product",
                            "order",
                            "feedback",
                            "partnership",
                            "other",
                          ] as const
                        ).map((subject) => (
                          <SelectItem key={subject} value={subject}>
                            {subjects(subject)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("messageLabel")}</FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={6} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditOpen(false)}
                >
                  {t("cancel")}
                </Button>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? t("submitting") : t("save")}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={statusMutation.isPending || optimisticStatus !== null}
        onClick={() =>
          toast.promise(changeStatus(), {
            loading: t("submitting"),
            success: t("statusSuccess"),
            error: (error) => error.message ?? t("submitError"),
          })
        }
      >
        {displayedStatus === "open" ? t("close") : t("reopen")}
      </Button>
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-label={t("delete")}
          onClick={() => setDeleteOpen(true)}
        >
          <Trash2 aria-hidden="true" />
        </Button>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteDescription", { name: contact.name })}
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
                toast.promise(remove(), {
                  loading: t("deleting"),
                  success: t("deleteSuccess"),
                  error: (error) => error.message ?? t("submitError"),
                });
              }}
            >
              {t("delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
