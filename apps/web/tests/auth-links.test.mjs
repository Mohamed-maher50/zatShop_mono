import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const webRoot = join(import.meta.dirname, "..");
const forms = [
  "src/features/auth/components/dashboard/Login.tsx",
  "src/features/auth/components/public/SigninForm.tsx",
  "src/features/auth/components/public/SignupForm.tsx",
  "src/features/auth/components/public/forgot-password-form.tsx",
  "src/features/auth/components/public/VerificationForm.tsx",
  "src/features/auth/components/public/ResetNewPasswordForm.tsx",
];

test("auth forms do not offer links that only jump to the current page", () => {
  for (const form of forms) {
    const source = readFileSync(join(webRoot, form), "utf8");
    assert.doesNotMatch(source, /href=["']#["']/, form);
  }
});

test("auth links retain the current locale", () => {
  for (const form of forms) {
    const source = readFileSync(join(webRoot, form), "utf8");
    assert.doesNotMatch(source, /href=\{(?:`\$\{)?AUTH_LINKS_ENUM\./, form);
  }
});

test("auth navigation destinations have pages", () => {
  const routeNames = [
    "signin",
    "signup",
    "forgot-password",
    "verification",
    "new-password",
  ];
  for (const name of routeNames) {
    const page = join(
      webRoot,
      "src/app/[locale]/(public)/auth",
      name,
      "page.tsx",
    );
    assert.ok(readFileSync(page, "utf8").includes("export default"), page);
  }
});
