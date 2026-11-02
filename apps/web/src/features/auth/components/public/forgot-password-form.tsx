"use client";
import { Button } from "@/components/ui/button";
import { Form, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AUTH_LINKS_ENUM } from "@/constants/Links";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import type React from "react";
import { useForgotPasswordForm } from "../../hooks/use-forgot-password-form";
import { AuthFormShell } from "../auth-form-shell";

type ForgotPasswordFormProps = React.HTMLAttributes<HTMLDivElement>;

export function ForgotPasswordForm({
  className,
  ...props
}: ForgotPasswordFormProps) {
  const locale = useLocale();
  const t = useTranslations("auth");
  const { form, onSubmit } = useForgotPasswordForm();

  return (
    <AuthFormShell
      title={t("forgotPassword.title")}
      description={t("forgotPassword.description")}
      className={className}
      {...props}
    >
      <Form {...form}>
        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          {/* Email Field */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="grid gap-2">
                <Label htmlFor="email">{t("fields.email")}</Label>
                <Input
                  {...field}
                  id="email"
                  type="email"
                  placeholder="example@email.com"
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
            {form.formState.isSubmitting ? t("sendingCode") : t("sendCode")}
          </Button>
        </form>
      </Form>
      <div className="border-t pt-5 text-sm leading-6 text-muted-foreground">
        <p className="text-sm text-muted-foreground">
          {t("checkEmailForCode")}
        </p>
      </div>

      <div className="text-center text-sm">
        {t("forgotPassword.rememberPassword")}
        <Link
          href={`/${locale}${AUTH_LINKS_ENUM.SIGNIN_PAGE}`}
          className="underline mx-2 underline-offset-4"
        >
          {t("forgotPassword.signIn")}
        </Link>
      </div>
    </AuthFormShell>
  );
}
