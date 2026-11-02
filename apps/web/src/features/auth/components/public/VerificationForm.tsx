"use client";

import type React from "react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useTranslations } from "next-intl";
import { useVerificationForm } from "../../hooks/use-verification-form";
import { AuthFormShell } from "../auth-form-shell";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

type OTPFormProps = React.HTMLAttributes<HTMLDivElement>;
const OTPInputSlots = () =>
  Array.from({ length: 6 }, (_, idx) => <InputOTPSlot key={idx} index={idx} />);

export function VerificationForm({ className, ...props }: OTPFormProps) {
  const t = useTranslations("auth");
  const { form, email, resetCode, isResending, onSubmit, resend } =
    useVerificationForm();

  return (
    <AuthFormShell
      title={t("verification.title")}
      description={t("verification.description", { email: email ?? "" })}
      className={className}
      {...props}
    >
      <Form {...form}>
        <form onSubmit={onSubmit} className="flex items-center flex-col gap-6">
          {/* OTP Field */}
          <FormField
            control={form.control}
            name="resetCode"
            render={({ field }) => (
              <FormItem className="grid gap-2">
                <FormLabel className="text-center block w-fit mx-auto">
                  {t("verification.expires")}
                </FormLabel>
                <InputOTP
                  dir="ltr"
                  maxLength={6}
                  {...field}
                  pattern={REGEXP_ONLY_DIGITS}
                >
                  <InputOTPGroup dir="ltr">
                    <OTPInputSlots />
                  </InputOTPGroup>
                </InputOTP>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full"
            disabled={
              form.formState.isSubmitting ||
              !form.formState.isDirty ||
              resetCode.length < 6
            }
          >
            {form.formState.isSubmitting
              ? t("verification.submitting")
              : t("verification.submit")}
          </Button>
        </form>
      </Form>

      <div className="text-center text-sm">
        {t("verification.noCode")}
        <Button
          type="button"
          variant={"link"}
          onClick={resend}
          className="underline mx-2 underline-offset-4"
          disabled={isResending}
        >
          {isResending ? t("verification.resending") : t("verification.resend")}
        </Button>
      </div>
    </AuthFormShell>
  );
}
