"use client";

import type React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useTranslations } from "next-intl";
import { useResetPasswordForm } from "../../hooks/use-reset-password-form";
import { AuthFormShell } from "../auth-form-shell";

type ResetPasswordFormProps = React.HTMLAttributes<HTMLDivElement>;

export function ResetPasswordForm({
  className,
  ...props
}: ResetPasswordFormProps) {
  const t = useTranslations("auth");
  const { form, ready, onSubmit } = useResetPasswordForm();

  if (!ready) return null;

  return (
    <AuthFormShell
      title={t("resetPassword.title")}
      description={t("resetPassword.description")}
      className={className}
      {...props}
    >
      <Form {...form}>
        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          {/* Password Field */}
          <FormField
            control={form.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem className="grid gap-2">
                <Label htmlFor="password">
                  {t("resetPassword.newPassword")}
                </Label>
                <Input
                  {...field}
                  id="password"
                  type="password"
                  placeholder={t("resetPassword.newPasswordPlaceholder")}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Password Confirmation Field */}
          <FormField
            control={form.control}
            name="passwordConfirm"
            render={({ field }) => (
              <FormItem className="grid gap-2">
                <Label htmlFor="passwordConfirm">
                  {t("resetPassword.confirmPassword")}
                </Label>
                <Input
                  {...field}
                  id="passwordConfirm"
                  type="password"
                  placeholder={t("resetPassword.confirmPasswordPlaceholder")}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting
              ? t("resetPassword.submitting")
              : t("resetPassword.submit")}
          </Button>
        </form>
      </Form>
    </AuthFormShell>
  );
}
