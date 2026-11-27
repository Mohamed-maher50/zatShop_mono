"use client";

import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useTranslations } from "next-intl";

import {
  Button,
  Field,
  FieldGroup,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Spinner,
} from "@/components/ui";
import { AUTH_LINKS_ENUM } from "@/constants/Links";
import { Link } from "@/lib/navigation";
import { useAccountActivationForm } from "../../hooks/use-account-activation-form";
import { AuthFormShell } from "../auth-form-shell";

export function AccountActivationForm() {
  const t = useTranslations("auth");
  const { form, email, code, isResending, onSubmit, resend } =
    useAccountActivationForm();
  return (
    <AuthFormShell
      title={t("activation.title")}
      description={t("activation.description", { email: email ?? "" })}
    >
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <FieldGroup>
            <FormField
              control={form.control}
              name="verificationCode"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FormItem>
                    <FormLabel>{t("activation.code")}</FormLabel>
                    <FormControl>
                      <InputOTP
                        {...field}
                        dir="ltr"
                        maxLength={6}
                        pattern={REGEXP_ONLY_DIGITS}
                        aria-invalid={fieldState.invalid}
                        disabled={form.formState.isSubmitting || isResending}
                      >
                        <InputOTPGroup dir="ltr">
                          {Array.from({ length: 6 }, (_, index) => (
                            <InputOTPSlot key={index} index={index} />
                          ))}
                        </InputOTPGroup>
                      </InputOTP>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                </Field>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FormItem>
                    <FormLabel>{t("fields.password")}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="password"
                        autoComplete="current-password"
                        aria-invalid={fieldState.invalid}
                        disabled={form.formState.isSubmitting || isResending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                </Field>
              )}
            />
            <p className="text-sm text-muted-foreground">
              {t("activation.expires")}
            </p>
            <Button
              type="submit"
              disabled={
                !email ||
                code.length !== 6 ||
                form.formState.isSubmitting ||
                isResending
              }
              aria-busy={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting && <Spinner />}
              {form.formState.isSubmitting
                ? t("activation.submitting")
                : t("activation.submit")}
            </Button>
          </FieldGroup>
        </form>
      </Form>
      <Button
        type="button"
        variant="outline"
        onClick={resend}
        disabled={!email || isResending || form.formState.isSubmitting}
      >
        {isResending && <Spinner />}
        {isResending ? t("verification.resending") : t("verification.resend")}
      </Button>
      <div className="flex flex-wrap justify-between gap-3 text-sm">
        <Link href={AUTH_LINKS_ENUM.FORGOT_PASSWORD_PAGE} className="underline">
          {t("signIn.forgotPassword")}
        </Link>
        <Link href={AUTH_LINKS_ENUM.SIGNIN_PAGE} className="underline">
          {t("signUp.signIn")}
        </Link>
      </div>
    </AuthFormShell>
  );
}
