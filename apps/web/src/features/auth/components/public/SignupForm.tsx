"use client";

import type { HTMLAttributes } from "react";

import { Link } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { AUTH_LINKS_ENUM } from "@/constants/Links";
import { Spinner } from "@/components/ui/spinner";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { AuthFormShell } from "../auth-form-shell";
import { useSignupForm } from "../../hooks/use-signup-form";

type SignupFormProps = HTMLAttributes<HTMLDivElement>;

export function SignupForm({ className, ...props }: SignupFormProps) {
  const t = useTranslations("auth");
  const returnToCheckout = useSearchParams().get("callbackUrl") === "/checkout";
  const { form, onSubmit } = useSignupForm();

  return (
    <AuthFormShell
      title={t("signUp.title")}
      description={t("signUp.description")}
      className={className}
      {...props}
    >
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <div className="flex flex-col gap-6">
            {/* Full Name Field */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="grid gap-2">
                  <Label htmlFor="fullName">{t("fields.name")}</Label>
                  <FormControl>
                    <Input
                      {...field}
                      id="fullName"
                      type="text"
                      placeholder={t("fields.namePlaceholder")}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email Field */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="grid gap-2">
                  <Label htmlFor="email">{t("fields.email")}</Label>
                  <FormControl>
                    <Input
                      {...field}
                      id="email"
                      type="email"
                      className="font-sans"
                      placeholder="m@example.com"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Password Field */}
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="grid gap-2">
                  <Label htmlFor="password">{t("fields.password")}</Label>
                  <FormControl>
                    <Input
                      {...field}
                      id="password"
                      type="password"
                      placeholder={t("fields.passwordPlaceholder")}
                    />
                  </FormControl>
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
                    {t("fields.confirmPassword")}
                  </Label>
                  <FormControl>
                    <Input
                      {...field}
                      id="passwordConfirm"
                      type="password"
                      placeholder={t("fields.confirmPasswordPlaceholder")}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Phone Field */}
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem className="grid gap-2">
                  <Label htmlFor="phone">
                    {t("fields.phone")}{" "}
                    <span className="text-muted-foreground">
                      {t("fields.optional")}
                    </span>
                  </Label>
                  <FormControl>
                    <Input
                      {...field}
                      id="phone"
                      type="tel"
                      dir="ltr"
                      placeholder={t("fields.phonePlaceholder")}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              className="w-full"
              type="submit"
              disabled={form.formState.isSubmitting || form.formState.isLoading}
            >
              <span hidden={!form.formState.isSubmitting}>
                <Spinner className="animate animate-spin" />
              </span>
              {form.formState.isSubmitting
                ? t("signUp.submitting")
                : t("signUp.submit")}
            </Button>
          </div>
        </form>
      </Form>

      <div className="text-center text-sm">
        {t("signUp.haveAccount")}
        <Link
          href={
            returnToCheckout
              ? "/auth/signin?callbackUrl=/checkout"
              : AUTH_LINKS_ENUM.SIGNIN_PAGE
          }
          className="underline mx-2 underline-offset-4"
        >
          {t("signUp.signIn")}
        </Link>
      </div>
    </AuthFormShell>
  );
}
