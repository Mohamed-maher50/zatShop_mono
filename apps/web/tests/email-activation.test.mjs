import assert from "node:assert/strict";
import test from "node:test";
import { chromium } from "playwright";

const baseUrl = process.env.AUTH_TEST_WEB_URL;

test(
  "signup waits for activation, supports resend, then signs in with the checkout destination",
  { skip: !baseUrl },
  async () => {
    const browser = await chromium.launch({
      channel: process.env.PLAYWRIGHT_CHANNEL,
    });
    try {
      for (const locale of ["en", "ar"]) {
        const page = await browser.newPage();
        let credentials;
        let activation;
        let resend;
        const emailLocales = {};
        let badCodeRejected = false;
        await page.route("**/api/v1/auth/signup", (route) => {
          emailLocales.signup = route.request().headers()["accept-language"];
          return route.fulfill({
            json: {
              status: "Success",
              verificationRequired: true,
              emailSent: true,
              activationToken: "t".repeat(64),
            },
          });
        });
        await page.route("**/api/v1/auth/resendActivation", async (route) => {
          resend = route.request().postDataJSON();
          emailLocales.resend = route.request().headers()["accept-language"];
          await route.fulfill({
            json: { status: "Success", message: "Requested" },
          });
        });
        await page.route("**/api/auth/callback/activation", async (route) => {
          activation = Object.fromEntries(
            new URLSearchParams(route.request().postData()),
          );
          emailLocales.activation = activation.locale;
          if (activation.verificationCode !== "654321") {
            badCodeRejected = true;
            await route.fulfill({
              status: 401,
              json: {
                url: `${baseUrl}/api/auth/error?error=CredentialsSignin`,
              },
            });
          } else
            await route.fulfill({
              json: { url: `${baseUrl}/${locale}/checkout` },
            });
        });
        await page.route("**/api/auth/callback/credentials", async (route) => {
          credentials = Object.fromEntries(
            new URLSearchParams(route.request().postData()),
          );
          await route.fulfill({
            json: { url: `${baseUrl}/${locale}/checkout` },
          });
        });
        await page.route(`**/${locale}/checkout**`, (route) => route.abort());
        await page.goto(
          `${baseUrl}/${locale}/auth/signup?callbackUrl=/checkout`,
        );
        await page.waitForLoadState("networkidle");
        const signup = page.locator('form:has(input[name="passwordConfirm"])');
        await signup.locator('input[name="name"]').fill("Audit Customer");
        await signup.locator('input[name="email"]').fill("audit@example.com");
        await signup.locator('input[name="password"]').fill("StrongSecret123!");
        await signup
          .locator('input[name="passwordConfirm"]')
          .fill("StrongSecret123!");
        await signup.locator('button[type="submit"]').click();
        await page.waitForURL(`**/${locale}/auth/activate?**`);
        assert.equal(credentials, undefined);
        assert.equal(
          new URL(page.url()).searchParams.get("email"),
          "audit@example.com",
        );
        assert.equal(
          new URL(page.url()).searchParams.get("callbackUrl"),
          "/checkout",
        );
        assert.ok(!page.url().includes("StrongSecret123"));
        const resent = page.waitForResponse((response) =>
          response.url().endsWith("/auth/resendActivation"),
        );
        await page
          .getByRole("button")
          .filter({ hasText: /Resend code|إعادة إرسال/ })
          .click();
        const form = page.locator('form:has(input[name="verificationCode"])');
        const otp = form.locator('input[autocomplete="one-time-code"]');
        await resent;
        assert.deepEqual(resend, { email: "audit@example.com" });
        await otp.fill("111111");
        assert.equal(await form.locator('input[type="password"]').count(), 0);
        const rejected = page.waitForResponse(
          (response) =>
            response.url().endsWith("/callback/activation") &&
            response.status() === 401,
        );
        await form.locator('button[type="submit"]').click();
        await rejected;
        assert.equal(badCodeRejected, true);
        assert.equal(credentials, undefined);
        await page.waitForFunction(
          () =>
            !document.querySelector('input[name="verificationCode"]').disabled,
        );
        await otp.press("ControlOrMeta+A");
        await otp.press("Backspace");
        await page.waitForFunction(
          () =>
            document.querySelector('input[name="verificationCode"]')?.value ===
            "",
        );
        await otp.pressSequentially("654321");
        assert.equal(await otp.inputValue(), "654321");
        const checkout = page
          .waitForRequest(
            (request) =>
              new URL(request.url()).pathname === `/${locale}/checkout`,
            { timeout: 8_000 },
          )
          .then(
            (request) => ({ request }),
            (error) => ({ error }),
          );
        await form.locator('button[type="submit"]').click();
        const destinationResult = await checkout;
        if (destinationResult.error) {
          throw destinationResult.error;
        }
        assert.equal(activation.email, "audit@example.com");
        assert.equal(activation.verificationCode, "654321");
        assert.equal(activation.activationToken, "t".repeat(64));
        assert.equal(activation.password, undefined);
        assert.equal(
          await page.evaluate(() => sessionStorage.getItem("zat:activation")),
          null,
        );
        assert.deepEqual(emailLocales, {
          signup: locale,
          resend: locale,
          activation: locale,
        });
        assert.equal(credentials, undefined);
        await page.close();
      }
    } finally {
      await browser.close();
    }
  },
);

test(
  "pending password login opens activation without exposing its password in the URL",
  { skip: !baseUrl },
  async () => {
    const browser = await chromium.launch({
      channel: process.env.PLAYWRIGHT_CHANNEL,
    });
    try {
      const page = await browser.newPage();
      await page.route("**/api/auth/callback/credentials", (route) =>
        route.fulfill({
          status: 401,
          json: { url: `${baseUrl}/api/auth/error?error=EmailNotVerified` },
        }),
      );
      await page.route("**/api/v1/auth/login", (route) =>
        route.fulfill({
          status: 403,
          json: {
            status: "fail",
            code: "EMAIL_NOT_VERIFIED",
            activationToken: "t".repeat(64),
          },
        }),
      );
      await page.goto(`${baseUrl}/en/auth/signin?callbackUrl=/checkout`);
      await page.waitForLoadState("networkidle");
      const form = page.locator('form:has(input[name="password"])');
      await form.locator('input[name="email"]').fill("audit@example.com");
      await form.locator('input[name="password"]').fill("StrongSecret123!");
      await form.locator('button[type="submit"]').click();
      await page.waitForURL("**/en/auth/activate?**");
      assert.equal(
        new URL(page.url()).searchParams.get("email"),
        "audit@example.com",
      );
      assert.equal(
        new URL(page.url()).searchParams.get("callbackUrl"),
        "/checkout",
      );
      assert.ok(!page.url().includes("StrongSecret123"));
    } finally {
      await browser.close();
    }
  },
);
