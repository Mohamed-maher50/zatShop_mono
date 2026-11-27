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
import { Spinner } from "@/components/ui/spinner";
import { AUTH_LINKS_ENUM } from "@/constants/Links";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { Link } from "@/lib/navigation";
import type { HTMLAttributes } from "react";
import { useCredentialsForm } from "../../hooks/use-credentials-form";
import { AuthFormShell } from "../auth-form-shell";

export function SigninForm({
  className,
  googleAvailable,
  ...props
}: HTMLAttributes<HTMLDivElement> & { googleAvailable: boolean }) {
  const t = useTranslations("auth");
  const returnToCheckout = useSearchParams().get("callbackUrl") === "/checkout";
  const { form, onSubmit, isGoogleSubmitting, signInWithGoogle } =
    useCredentialsForm("shop", googleAvailable);

  return (
    <AuthFormShell
      title={t("signIn.title")}
      description={t("signIn.description")}
      className={className}
      {...props}
    >
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <div className="flex flex-col gap-6">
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

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="grid gap-2">
                  <div className="flex items-center">
                    <Label htmlFor="password">{t("fields.password")}</Label>
                  </div>
                  <FormControl>
                    <Input {...field} id="password" type="password" />
                  </FormControl>
                  <Link
                    href={AUTH_LINKS_ENUM.FORGOT_PASSWORD_PAGE}
                    className="ml-auto mx-1.5 underline text-sm underline-offset-2 hover:underline"
                  >
                    {t("signIn.forgotPassword")}
                  </Link>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              className="w-full"
              type="submit"
              disabled={
                form.formState.isSubmitting ||
                form.formState.isLoading ||
                isGoogleSubmitting
              }
            >
              <span hidden={!form.formState.isSubmitting}>
                <Spinner className="animate animate-spin" />
              </span>
              {form.formState.isSubmitting
                ? t("signIn.submitting")
                : t("signIn.submit")}
            </Button>
          </div>
        </form>
      </Form>

      {googleAvailable && (
        <>
          <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:border-t after:border-border">
            <span className="relative z-10 bg-background px-2 text-muted-foreground">
              {t("signIn.orContinueWith")}
            </span>
          </div>
          <Button
            variant="outline"
            type="button"
            onClick={signInWithGoogle}
            disabled={form.formState.isSubmitting || isGoogleSubmitting}
            aria-busy={isGoogleSubmitting}
            className="w-full"
          >
            {isGoogleSubmitting ? (
              <Spinner />
            ) : (
              <Image width={16} height={16} src="/google-color.svg" alt="" />
            )}
            <span>{t("signIn.google")}</span>
          </Button>
        </>
      )}

      <div className="text-center text-sm">
        {t("signIn.noAccount")}
        <Link
          href={
            returnToCheckout
              ? "/auth/signup?callbackUrl=/checkout"
              : AUTH_LINKS_ENUM.SIGNUP_PAGE
          }
          className="underline mx-2 underline-offset-4"
        >
          {t("signIn.signUp")}
        </Link>
      </div>
    </AuthFormShell>
  );
}
