import {
  loginSchema,
  resetPasswordSchema,
  verifyResetCodeSchema,
} from "@repo/zod";
import { z } from "zod";

export const verifyResetCodeRequestSchema = verifyResetCodeSchema.extend({
  email: loginSchema.shape.email,
});

export const resetPasswordRequestSchema = resetPasswordSchema.safeExtend({
  resetToken: z.string().regex(/^[a-f0-9]{64}$/),
});

export type ResetPasswordRequest = z.infer<typeof resetPasswordRequestSchema>;
export type VerifyResetCodeRequest = z.infer<
  typeof verifyResetCodeRequestSchema
>;
