"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAccessToken } from "@/features/auth";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import { dashboardContactSchema, type DashboardContactInput } from "../schemas/dashboard-contact.schema";

type Contact = components["schemas"]["Contact"];

export function useDashboardContactForm(contact: Contact, onSuccess: () => void) {
  const t = useTranslations("contacts.form");
  const { accessToken } = useAccessToken();
  const queryClient = useQueryClient();
  const updateContact = apiQuery.useMutation("put", "/contacts/{id}");
  const form = useForm<DashboardContactInput>({
    resolver: zodResolver(dashboardContactSchema),
    defaultValues: {
      name: contact.name,
      email: contact.email,
      subject: contact.subject,
      message: contact.message,
    },
  });

  useEffect(() => {
    form.reset({
      name: contact.name,
      email: contact.email,
      subject: contact.subject,
      message: contact.message,
    });
  }, [contact, form]);

  async function submit(values: DashboardContactInput) {
    if (!accessToken) throw new Error(t("authenticationRequired"));
    if (!contact._id) throw new Error(t("submitError"));
    await updateContact.mutateAsync({
      body: {
        name: values.name,
        email: values.email,
        subject: values.subject,
        message: values.message,
      },
      headers: { Authorization: `Bearer ${accessToken}` },
      params: { path: { id: contact._id } },
    });
    await queryClient.invalidateQueries({ queryKey: ["get", "/contacts"] });
    onSuccess();
  }

  async function onSubmit(values: DashboardContactInput) {
    const submission = submit(values);
    toast.promise(submission, {
      loading: t("submitting"),
      success: t("success"),
      error: (error) => error.message ?? t("submitError"),
    });
    await submission.catch(() => undefined);
  }

  return { form, onSubmit: form.handleSubmit(onSubmit) };
}
