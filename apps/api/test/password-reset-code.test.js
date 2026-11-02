import { describe, expect, test } from "@jest/globals";

import { generatePasswordResetCode } from "../utils/passwordResetCode.js";

describe("password reset codes", () => {
  test("always produces six digits", () => {
    for (let index = 0; index < 1000; index += 1) {
      expect(generatePasswordResetCode()).toMatch(/^\d{6}$/);
    }
  });
});
