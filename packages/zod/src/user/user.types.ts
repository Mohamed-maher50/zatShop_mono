import type { z } from "zod";

import type {
  changeLoggedUserPasswordRequestSchema,
  changeUserPasswordRequestSchema,
  cloudinaryImageUrlSchema,
  createUserRequestSchema,
  createUserSchema,
  egyptianPhoneSchema,
  updateLoggedUserRequestSchema,
  updateLoggedUserSchema,
  updateUserRequestSchema,
  updateUserSchema,
  userEmailSchema,
  userFormPhoneSchema,
  userParamsSchema,
  userPasswordChangeSchema,
  userPasswordSchema,
  userProfileFormSchema,
  userRoleSchema,
  userSchema,
} from "./user.schema";

export type UserRole = z.infer<typeof userRoleSchema>;
export type UserEmail = z.infer<typeof userEmailSchema>;
export type EgyptianPhone = z.infer<typeof egyptianPhoneSchema>;
export type UserPassword = z.infer<typeof userPasswordSchema>;
export type CloudinaryImageUrl = z.infer<typeof cloudinaryImageUrlSchema>;
export type UserFormPhone = z.input<typeof userFormPhoneSchema>;
export type UserFormValues = z.input<typeof userSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UserPasswordChangeInput = z.infer<typeof userPasswordChangeSchema>;
export type UpdateLoggedUserInput = z.infer<typeof updateLoggedUserSchema>;
export type UserProfileFormValues = z.input<typeof userProfileFormSchema>;
export type UserParams = z.infer<typeof userParamsSchema>;
export type CreateUserRequest = z.infer<typeof createUserRequestSchema>;
export type UpdateUserRequest = z.infer<typeof updateUserRequestSchema>;
export type ChangeUserPasswordRequest = z.infer<
  typeof changeUserPasswordRequestSchema
>;
export type ChangeLoggedUserPasswordRequest = z.infer<
  typeof changeLoggedUserPasswordRequestSchema
>;
export type UpdateLoggedUserRequest = z.infer<
  typeof updateLoggedUserRequestSchema
>;
