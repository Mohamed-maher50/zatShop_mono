import assert from "node:assert/strict";
import test from "node:test";

import { resetCodeSession } from "../src/features/auth/reset-code-session.ts";

test("reset code stays scoped to the verified email and can be cleared", () => {
  const values = new Map();
  globalThis.sessionStorage = {
    setItem(key, value) {
      values.set(key, value);
    },
    getItem(key) {
      return values.get(key) ?? null;
    },
    removeItem(key) {
      values.delete(key);
    },
  };

  resetCodeSession.save("ada@example.com", "123456");
  assert.equal(resetCodeSession.read("ada@example.com"), "123456");
  assert.equal(resetCodeSession.read("other@example.com"), null);
  resetCodeSession.clear();
  assert.equal(resetCodeSession.read("ada@example.com"), null);
});
