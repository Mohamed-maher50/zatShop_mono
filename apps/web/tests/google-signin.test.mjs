import assert from "node:assert/strict";
import test from "node:test";
import { chromium } from "playwright";

const baseUrl = process.env.GOOGLE_AUTH_TEST_WEB_URL;

test(
  "configured Google sign-in is available to the web app",
  { skip: !baseUrl },
  async () => {
    const response = await fetch(`${baseUrl}/api/auth/providers`);
    assert.equal(response.status, 200);
    const providers = await response.json();
    assert.equal(providers.google?.type, "oauth");
    assert.equal(
      new URL(providers.google.callbackUrl).pathname,
      "/api/auth/callback/google",
    );
  },
);

test(
  "Google button starts OAuth and retains the locale and checkout destination",
  { skip: !baseUrl },
  async () => {
    const browser = await chromium.launch({
      channel: process.env.PLAYWRIGHT_CHANNEL,
    });
    try {
      for (const locale of ["ar", "en"]) {
        const page = await browser.newPage();
        await page.route("https://accounts.google.com/**", (route) =>
          route.abort(),
        );
        await page.goto(
          `${baseUrl}/${locale}/auth/signin?callbackUrl=/checkout`,
        );
        const button = page.getByRole("button", { name: /google|جوجل/i });
        await button.waitFor({ state: "visible", timeout: 10_000 });
        let releaseSignIn;
        const signInPending = new Promise((resolve) => {
          releaseSignIn = resolve;
        });
        await page.route("**/api/auth/signin/google", async (route) => {
          await signInPending;
          await route.continue();
        });
        const authorization = page.waitForRequest(
          (request) =>
            new URL(request.url()).hostname === "accounts.google.com",
        );
        await button.click();
        await page.waitForFunction(() =>
          Boolean(document.querySelector('button[aria-busy="true"]:disabled')),
        );
        assert.equal(await button.isDisabled(), true);
        assert.equal(
          await page
            .locator('form:has(input[name="password"]) button[type="submit"]')
            .isDisabled(),
          true,
        );
        releaseSignIn();
        const request = await authorization;
        const url = new URL(request.url());
        assert.equal(url.searchParams.get("response_type"), "code");
        assert.equal(
          new URL(url.searchParams.get("redirect_uri")).pathname,
          "/api/auth/callback/google",
        );
        assert.ok(url.searchParams.get("state"));
        const cookies = await page.context().cookies(baseUrl);
        const callback = cookies.find((cookie) =>
          cookie.name.endsWith("next-auth.callback-url"),
        );
        assert.equal(
          new URL(decodeURIComponent(callback.value)).pathname,
          `/${locale}/checkout`,
        );
        await page.close();
      }
    } finally {
      await browser.close();
    }
  },
);

test(
  "configured Google button does not depend on the browser providers request",
  { skip: !baseUrl },
  async () => {
    const browser = await chromium.launch({
      channel: process.env.PLAYWRIGHT_CHANNEL,
    });
    try {
      const page = await browser.newPage();
      let providerRequests = 0;
      await page.route("**/api/auth/providers", async (route) => {
        providerRequests += 1;
        await route.fulfill({
          status: 503,
          json: { error: "Temporarily unavailable" },
        });
      });
      await page.goto(`${baseUrl}/ar/auth/signin`);
      await page.waitForLoadState("networkidle");
      assert.equal(providerRequests, 0);
      assert.equal(
        await page.getByRole("button", { name: /google|جوجل/i }).count(),
        1,
      );
    } finally {
      await browser.close();
    }
  },
);
