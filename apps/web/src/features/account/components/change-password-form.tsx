"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { useChangePasswordForm } from "../hooks/use-change-password-form";

export function ChangePasswordForm({ email }: { email: string }) {
  const t = useTranslations("account.profile");
  const { form, onSubmit } = useChangePasswordForm(email);

  const fields = [
    {
      name: "currentPassword",
      label: "currentPassword",
      autoComplete: "current-password",
    },
    { name: "password", label: "newPassword", autoComplete: "new-password" },
    {
      name: "passwordConfirm",
      label: "confirmPassword",
      autoComplete: "new-password",
    },
  ] as const;

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FieldGroup className="grid gap-5 sm:grid-cols-2">
          {fields.map(({ name, label, autoComplete }) => (
            <FormField
              key={name}
              control={form.control}
              name={name}
              render={({ field, fieldState }) => (
                <Field
                  className={
                    name === "currentPassword"
                      ? "text-xs sm:col-span-2"
                      : "text-xs"
                  }
                  data-invalid={fieldState.invalid}
                >
                  <FormItem>
                    <FormLabel>{t(label)}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="password"
                        autoComplete={autoComplete}
                        aria-invalid={fieldState.invalid}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                </Field>
              )}
            />
          ))}
        </FieldGroup>
        <Button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="h-11 rounded-none px-6 text-xs"
        >
          {form.formState.isSubmitting
            ? t("changingPassword")
            : t("changePassword")}
        </Button>
      </form>
    </Form>
  );
}
