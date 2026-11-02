import { describe, expect, test } from "@jest/globals";
import { resetPasswordSchema } from "@repo/zod";

describe("password reset contract", () => {
  const input = {
    email: "ada@example.com",
    newPassword: "NewSecret123!",
    passwordConfirm: "NewSecret123!",
  };

  test("requires a six-digit code when setting a new password", () => {
    expect(resetPasswordSchema.safeParse(input).success).toBe(false);
    const result = resetPasswordSchema.safeParse({
      ...input,
      resetCode: "123456",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.resetCode).toBe("123456");
  });
});
