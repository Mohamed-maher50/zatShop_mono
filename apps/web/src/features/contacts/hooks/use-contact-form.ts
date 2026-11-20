"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { apiClient } from "@/lib";
import type { CreateContactInput } from "@repo/zod";

import {
  dashboardContactSchema,
  type DashboardContactInput,
} from "../schemas/dashboard-contact.schema";

export function useContactForm(subjects: CreateContactInput["subject"][]) {
  const form = useForm<DashboardContactInput>({
    resolver: zodResolver(dashboardContactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: subjects[0],
      message: "",
    },
  });

  async function submit(values: DashboardContactInput) {
    try {
      const { error, response } = await apiClient.POST("/contacts", {
        body: {
          name: values.name,
          email: values.email,
          subject: values.subject,
          message: values.message,
        },
      });
      if (error || !response.ok) {
        toast.error("تعذّر إرسال الرسالة. حاول مرة أخرى.");
        return;
      }
      form.reset();
      toast.success("تم إرسال رسالتك بنجاح.");
    } catch {
      toast.error("تعذّر إرسال الرسالة. حاول مرة أخرى.");
    }
  }

  return { form, onSubmit: form.handleSubmit(submit) };
}
