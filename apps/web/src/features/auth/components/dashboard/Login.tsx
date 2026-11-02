"use client";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AUTH_LINKS_ENUM } from "@/constants/Links";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import type { HTMLAttributes } from "react";
import { useCredentialsForm } from "../../hooks/use-credentials-form";
import { AuthFormShell } from "../auth-form-shell";

export function LoginPage({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  const t = useTranslations("common.login");
  const locale = useLocale();
  const { form, onSubmit } = useCredentialsForm("dashboard");

  return (
    <AuthFormShell
      title={t("title")}
      description={t("subtitle")}
      className={className}
      {...props}
    >
      <Form {...form}>
        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="grid gap-2">
                <Label htmlFor="email">{t("email")}</Label>
                <FormControl>
                  <Input
                    {...field}
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    disabled={form.formState.isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">{t("password")}</Label>
                  <Link
                    href={`/${locale}${AUTH_LINKS_ENUM.FORGOT_PASSWORD_PAGE}`}
                    className="ml-auto mx-1.5 text-sm underline-offset-2 hover:underline"
                  >
                    {t("forgetPassword")}
                  </Link>
                </div>
                <FormControl>
                  <Input
                    {...field}
                    id="password"
                    type="password"
                    disabled={form.formState.isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? t("loggingIn") : t("loginButton")}
          </Button>
        </form>
      </Form>

      <div className="text-center text-sm">
        {t("newAccountLabel")}
        <Link
          href={`/${locale}${AUTH_LINKS_ENUM.SIGNUP_PAGE}`}
          className="underline mx-2 underline-offset-4"
        >
          {t("signUp")}
        </Link>
      </div>
    </AuthFormShell>
  );
}
