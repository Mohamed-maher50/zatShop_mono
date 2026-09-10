import { z } from "zod";

import { entityIdParamsSchema, imageUrlSchema } from "../shared";

export const userRoleSchema = z.enum(["user", "manager", "admin"], {
  message: "دور المستخدم غير صالح.",
});

export const userNameSchema = z
  .string()
  .trim()
  .min(3, "يجب ألا يقل الاسم عن 3 أحرف.")
  .max(100, "يجب ألا يزيد الاسم عن 100 حرف.");

export const userEmailSchema = z
  .email("صيغة البريد الإلكتروني غير صالحة.")
  .trim()
  .toLowerCase();

export const egyptianPhoneSchema = z
  .string()
  .trim()
  .regex(/^(?:\+20|0020|0)?1[0125]\d{8}$/, "يُقبل رقم هاتف مصري فقط.");

export const userFormPhoneSchema = z.union([
  egyptianPhoneSchema,
  z.literal(""),
]);

export const userPasswordSchema = z
  .string()
  .min(6, "يجب ألا تقل كلمة المرور عن 6 أحرف.")
  .max(128, "يجب ألا تزيد كلمة المرور عن 128 حرفًا.");

export const cloudinaryImageUrlSchema = imageUrlSchema.refine((value) => {
  const url = new URL(value);

  return url.protocol === "https:" && url.hostname === "res.cloudinary.com";
}, "يجب أن يكون رابط الصورة من Cloudinary ويستخدم HTTPS.");

export const userSchema = z.object({
  email: userEmailSchema,
  isDeleted: z.boolean(),
  name: userNameSchema,
  phone: userFormPhoneSchema.optional(),
  role: userRoleSchema,
});

export const createUserSchema = z
  .object({
    email: userEmailSchema,
    name: userNameSchema,
    password: userPasswordSchema,
    passwordConfirm: userPasswordSchema,
    phone: egyptianPhoneSchema.optional(),
  })
  .refine(({ password, passwordConfirm }) => password === passwordConfirm, {
    message: "تأكيد كلمة المرور غير صحيح.",
    path: ["passwordConfirm"],
  });

export const updateUserSchema = z
  .object({
    email: userEmailSchema.optional(),
    isDeleted: z.boolean().optional(),
    name: userNameSchema.optional(),
    phone: egyptianPhoneSchema.optional(),
    role: userRoleSchema.optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    message: "يجب إدخال حقل واحد على الأقل لتحديث المستخدم.",
  });

export const userPasswordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "كلمة المرور الحالية مطلوبة."),
    password: userPasswordSchema,
    passwordConfirm: userPasswordSchema,
  })
  .refine(({ password, passwordConfirm }) => password === passwordConfirm, {
    message: "تأكيد كلمة المرور غير صحيح.",
    path: ["passwordConfirm"],
  });

export const updateLoggedUserSchema = z
  .object({
    email: userEmailSchema.optional(),
    image: cloudinaryImageUrlSchema.nullable().optional(),
    name: userNameSchema.optional(),
    phone: egyptianPhoneSchema.optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    message: "يجب إدخال حقل واحد على الأقل لتحديث الملف الشخصي.",
  });

export const userProfileFormSchema = z
  .object({
    email: userEmailSchema.optional(),
    image: imageUrlSchema.or(z.literal("")).nullable().optional(),
    name: userNameSchema.optional(),
    phone: userFormPhoneSchema.optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    message: "يجب إدخال حقل واحد على الأقل لتحديث الملف الشخصي.",
  });

export const userParamsSchema = entityIdParamsSchema;
