import { z } from "zod";

import { egyptianPhoneSchema, userEmailSchema, userNameSchema } from "../user";

export const authPasswordSchema = z
  .string()
  .min(8, "يجب ألا تقل كلمة المرور عن 8 أحرف.")
  .max(128, "يجب ألا تزيد كلمة المرور عن 128 حرفًا.")
  .refine(
    (value) => /[a-z]/.test(value),
    "يجب أن تحتوي كلمة المرور على حرف إنجليزي صغير.",
  )
  .refine(
    (value) => /[A-Z]/.test(value),
    "يجب أن تحتوي كلمة المرور على حرف إنجليزي كبير.",
  )
  .refine((value) => /[0-9]/.test(value), "يجب أن تحتوي كلمة المرور على رقم.")
  .refine(
    (value) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(value),
    "يجب أن تحتوي كلمة المرور على رمز خاص.",
  )
  .refine(
    (value) => !/\s/.test(value),
    "لا يمكن أن تحتوي كلمة المرور على مسافات.",
  );

export const loginPasswordSchema = z
  .string()
  .min(6, "يجب ألا تقل كلمة المرور عن 6 أحرف.")
  .max(128, "يجب ألا تزيد كلمة المرور عن 128 حرفًا.");

export const authPhoneSchema = z.union([egyptianPhoneSchema, z.literal("")]);

export const signupNameSchema = userNameSchema
  .refine(
    (value) => value.split(" ").filter(Boolean).length >= 2,
    "يرجى إدخال الاسم الأول واسم العائلة.",
  )
  .refine(
    (value) => /^[a-zA-Z\u0600-\u06FF\s'-]+$/.test(value),
    "يجب أن يحتوي الاسم على أحرف ومسافات وشرطات وعلامة اقتباس مفردة فقط.",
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
    message: "كلمتا المرور غير متطابقتين. يرجى التأكد من تطابقهما.",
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
      message: "لا يجب أن تحتوي كلمة المرور على اسمك أو بريدك الإلكتروني.",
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
  .regex(/^\d{6}$/, "يجب أن يتكوّن رمز التحقق من 6 أرقام بالضبط.");

export const accountActivationSchema = z.object({
  email: userEmailSchema,
  verificationCode: verificationCodeSchema,
  password: loginPasswordSchema,
});
export const accountActivationFormSchema = accountActivationSchema.pick({
  verificationCode: true,
  password: true,
});

export const verifyResetCodeSchema = z.object({
  email: userEmailSchema,
  resetCode: verificationCodeSchema,
});

export const resetPasswordSchema = z
  .object({
    email: userEmailSchema,
    resetCode: verificationCodeSchema,
    newPassword: authPasswordSchema,
    passwordConfirm: authPasswordSchema,
  })
  .refine(
    ({ newPassword, passwordConfirm }) => newPassword === passwordConfirm,
    {
      message: "تأكيد كلمة المرور غير متطابق.",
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
      message: "تأكيد كلمة المرور غير متطابق.",
      path: ["passwordConfirm"],
    },
  );

export const googleAuthenticationSchema = z.object({
  id_token: z.string().trim().min(1, "رمز تعريف Google مطلوب."),
});
