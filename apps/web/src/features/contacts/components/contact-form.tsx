"use client";

import { ArrowUpLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { CreateContactInput } from "@repo/zod";

import { useContactForm } from "../hooks/use-contact-form";

const inputClassName =
  "h-12 rounded-none border-border bg-background px-4 shadow-none";
const subjectLabels: Record<CreateContactInput["subject"], string> = {
  product: "استفسار عن منتج",
  order: "سؤال عن طلب",
  feedback: "ملاحظات أو اقتراحات",
  partnership: "شراكة",
  other: "أخرى",
};

export function ContactForm({
  subjects,
}: {
  subjects: CreateContactInput["subject"][];
}) {
  const { form, onSubmit } = useContactForm(subjects);

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="flex flex-col gap-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>الاسم الكامل</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    autoComplete="name"
                    placeholder="اسمك الكامل"
                    aria-invalid={fieldState.invalid}
                    className={inputClassName}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>البريد الإلكتروني</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    dir="ltr"
                    aria-invalid={fieldState.invalid}
                    className={inputClassName}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="subject"
          render={({ field, fieldState }) => (
            <FormItem className="flex flex-col gap-2">
              <FormLabel>موضوع الرسالة</FormLabel>
              <FormControl>
                <select
                  {...field}
                  aria-invalid={fieldState.invalid}
                  className="h-12 w-full rounded-none border border-border bg-background px-4 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive"
                >
                  {subjects.map((subject) => (
                    <option key={subject} value={subject}>
                      {subjectLabels[subject]}
                    </option>
                  ))}
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="message"
          render={({ field, fieldState }) => (
            <FormItem className="flex flex-col gap-2">
              <FormLabel>رسالتك</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  rows={6}
                  placeholder="اكتب تفاصيل استفسارك هنا..."
                  aria-invalid={fieldState.invalid}
                  className="min-h-40 resize-y rounded-none border-border bg-background px-4 py-3 shadow-none"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            سنستخدم بريدك للرد على استفسارك.
          </p>
          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="h-12 rounded-none px-7 sm:min-w-44"
          >
            {form.formState.isSubmitting ? "جارٍ الإرسال..." : "إرسال الرسالة"}
            <ArrowUpLeft aria-hidden="true" />
          </Button>
        </div>
      </form>
    </Form>
  );
}
