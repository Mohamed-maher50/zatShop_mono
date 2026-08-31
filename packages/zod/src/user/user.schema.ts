import { z } from "zod";

import {
  entityIdParamsSchema,
  entityIdRequestSchema,
  imageUrlSchema,
} from "../shared";

export const userRoleSchema = z.enum(["user", "manager", "admin"], {
  message: "Invalid role option",
});

export const userNameSchema = z
  .string()
  .trim()
  .min(3, "Name must be at least 3 characters")
  .max(100, "Name must be at most 100 characters");

export const userEmailSchema = z
  .email("Invalid email format")
  .trim()
  .toLowerCase();

export const egyptianPhoneSchema = z
  .string()
  .trim()
  .regex(
    /^(?:\+20|0020|0)?1[0125]\d{8}$/,
    "Accept only Egyptian phone numbers",
  );

export const userFormPhoneSchema = z.union([
  egyptianPhoneSchema,
  z.literal(""),
]);

export const userPasswordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .max(128, "Password must be at most 128 characters");

export const cloudinaryImageUrlSchema = imageUrlSchema.refine(
  (value) => {
    const url = new URL(value);

    return url.protocol === "https:" && url.hostname === "res.cloudinary.com";
  },
  "Image must be an HTTPS Cloudinary URL",
);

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
    message: "Password confirmation is incorrect",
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
    message: "Provide at least one user field to update",
  });

export const userPasswordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    password: userPasswordSchema,
    passwordConfirm: userPasswordSchema,
  })
  .refine(({ password, passwordConfirm }) => password === passwordConfirm, {
    message: "Password confirmation is incorrect",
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
    message: "Provide at least one profile field to update",
  });

export const userProfileFormSchema = z
  .object({
    email: userEmailSchema.optional(),
    image: imageUrlSchema.or(z.literal("")).nullable().optional(),
    name: userNameSchema.optional(),
    phone: userFormPhoneSchema.optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    message: "Provide at least one profile field to update",
  });

export const userParamsSchema = entityIdParamsSchema;
export const userParamsRequestSchema = entityIdRequestSchema;

export const createUserRequestSchema = z.object({
  body: createUserSchema,
});

export const updateUserRequestSchema = z.object({
  body: updateUserSchema,
  params: userParamsSchema,
});

export const changeUserPasswordRequestSchema = z.object({
  body: userPasswordChangeSchema,
  params: userParamsSchema,
});

export const changeLoggedUserPasswordRequestSchema = z.object({
  body: userPasswordChangeSchema,
});

export const updateLoggedUserRequestSchema = z.object({
  body: updateLoggedUserSchema,
});
