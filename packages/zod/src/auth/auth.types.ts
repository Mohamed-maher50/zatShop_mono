import type { z } from "zod";

import type {
  accountActivationFormSchema,
  accountActivationSchema,
  authPasswordSchema,
  forgotPasswordSchema,
  googleAuthenticationSchema,
  loginPasswordSchema,
  loginSchema,
  resetPasswordFormSchema,
  resetPasswordSchema,
  signupSchema,
  verificationCodeSchema,
  verifyResetCodeSchema,
} from "./auth.schema";

export type AccountActivationInput = z.infer<typeof accountActivationSchema>;
export type AccountActivationFormValues = z.input<
  typeof accountActivationFormSchema
>;

export type AuthPassword = z.infer<typeof authPasswordSchema>;
export type LoginPassword = z.infer<typeof loginPasswordSchema>;
export type SignupFormValues = z.input<typeof signupSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type LoginFormValues = z.input<typeof loginSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordFormValues = z.input<typeof forgotPasswordSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type VerificationCode = z.infer<typeof verificationCodeSchema>;
export type VerificationFormValues = z.input<typeof verifyResetCodeSchema>;
export type VerifyResetCodeInput = z.infer<typeof verifyResetCodeSchema>;
export type ResetPasswordFormValues = z.input<typeof resetPasswordFormSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type GoogleAuthenticationInput = z.infer<
  typeof googleAuthenticationSchema
>;
