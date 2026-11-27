import assert from "node:assert/strict";
import test from "node:test";
import { chromium } from "playwright";

const baseUrl = process.env.AUTH_TEST_WEB_URL;

test(
  "password recovery sends the verified email with the code and clears recovery state",
  { skip: !baseUrl },
  async () => {
    const browser = await chromium.launch({
      channel: process.env.PLAYWRIGHT_CHANNEL,
    });
    try {
      const page = await browser.newPage();
      let verification;
      let reset;
      let resetLocale;
      await page.route("**/api/v1/auth/verifyResetCode", async (route) => {
        verification = route.request().postDataJSON();
        await route.fulfill({ json: { status: "Success" } });
      });
      await page.route("**/api/v1/auth/resetPassword", async (route) => {
        reset = route.request().postDataJSON();
        resetLocale = route.request().headers()["accept-language"];
        await route.fulfill({ json: { token: "mock-reset-response" } });
      });
      await page.goto(
        `${baseUrl}/en/auth/verification?email=audit%40example.com`,
      );
      const otp = page.locator('input[autocomplete="one-time-code"]');
      await otp.fill("123456");
      await page
        .locator(
          'form:has(input[autocomplete="one-time-code"]) button[type="submit"]',
        )
        .click();
      await page.waitForURL("**/en/auth/new-password?email=**");
      assert.deepEqual(verification, {
        email: "audit@example.com",
        resetCode: "123456",
      });
      await page.locator('input[name="newPassword"]').fill("AnotherSecret123!");
      await page
        .locator('input[name="passwordConfirm"]')
        .fill("AnotherSecret123!");
      await page
        .locator('form:has(input[name="newPassword"]) button[type="submit"]')
        .click();
      await page.waitForURL("**/en/auth/signin");
      assert.deepEqual(reset, {
        email: "audit@example.com",
        resetCode: "123456",
        newPassword: "AnotherSecret123!",
        passwordConfirm: "AnotherSecret123!",
      });
      assert.equal(resetLocale, "en");
      assert.equal(
        await page.evaluate(() => sessionStorage.getItem("zat:password-reset")),
        null,
      );
    } finally {
      await browser.close();
    }
  },
);
