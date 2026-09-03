import { z } from "zod";

import { egyptianPhoneSchema, userEmailSchema, userNameSchema } from "../user";

export const authPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be at most 128 characters")
  .refine(
    (value) => /[a-z]/.test(value),
    "Password must contain a lowercase letter",
  )
  .refine(
    (value) => /[A-Z]/.test(value),
    "Password must contain an uppercase letter",
  )
  .refine((value) => /[0-9]/.test(value), "Password must contain a number")
  .refine(
    (value) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/.test(value),
    "Password must contain a special character",
  )
  .refine((value) => !/\s/.test(value), "Password cannot contain spaces");

export const loginPasswordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .max(128, "Password must be at most 128 characters");

export const authPhoneSchema = z.union([egyptianPhoneSchema, z.literal("")]);

export const signupNameSchema = userNameSchema
  .refine(
    (value) => value.split(" ").filter(Boolean).length >= 2,
    "Please enter your full name (first and last name)",
  )
  .refine(
    (value) => /^[a-zA-Z\u0600-\u06FF\s'-]+$/.test(value),
    "Name can only contain letters, spaces, hyphens, and apostrophes",
  );

export const signupSchema = z
  .object({
    email: userEmailSchema,
    name: signupNameSchema,
    password: authPasswordSchema,
    passwordConfirm: authPasswordSchema,
    phone: authPhoneSchema.optional(),
  })
  .refine(({ password, passwordConfirm }) => password === passwordConfirm, {
    message:
      "Passwords don't match. Please make sure both passwords are identical",
    path: ["passwordConfirm"],
  })
  .refine(
    ({ email, name, password }) => {
      const emailLocal = email.split("@")[0].toLowerCase();
      const nameParts = name.toLowerCase().split(" ");
      const passwordLower = password.toLowerCase();

      return (
        !nameParts.some(
          (part) => part.length > 2 && passwordLower.includes(part),
        ) && !passwordLower.includes(emailLocal)
      );
    },
    {
      message: "Password should not contain your name or email",
      path: ["password"],
    },
  );

export const loginSchema = z.object({
  email: userEmailSchema,
  password: loginPasswordSchema,
  rememberMe: z.boolean().optional(),
});

export const forgotPasswordSchema = z.object({
  email: userEmailSchema,
});

export const verificationCodeSchema = z
  .string()
  .regex(/^\d{6}$/, "OTP must be exactly 6 digits");

export const verifyResetCodeSchema = z.object({
  resetCode: verificationCodeSchema,
});

export const resetPasswordSchema = z
  .object({
    email: userEmailSchema,
    newPassword: authPasswordSchema,
    passwordConfirm: authPasswordSchema,
  })
  .refine(
    ({ newPassword, passwordConfirm }) => newPassword === passwordConfirm,
    {
      message: "Password confirmation does not match",
      path: ["passwordConfirm"],
    },
  );

export const resetPasswordFormSchema = z
  .object({
    newPassword: authPasswordSchema,
    passwordConfirm: authPasswordSchema,
  })
  .refine(
    ({ newPassword, passwordConfirm }) => newPassword === passwordConfirm,
    {
      message: "Password confirmation does not match",
      path: ["passwordConfirm"],
    },
  );

export const googleAuthenticationSchema = z.object({
  id_token: z.string().trim().min(1, "ID token is required"),
});

export const signupRequestSchema = z.object({ body: signupSchema });
export const loginRequestSchema = z.object({ body: loginSchema });
export const forgotPasswordRequestSchema = z.object({
  body: forgotPasswordSchema,
});
export const verifyResetCodeRequestSchema = z.object({
  body: verifyResetCodeSchema,
});
export const resetPasswordRequestSchema = z.object({
  body: resetPasswordSchema,
});
export const googleAuthenticationRequestSchema = z.object({
  body: googleAuthenticationSchema,
});
