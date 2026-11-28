import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../", import.meta.url));

test("a new cart shows checkout after a previous order succeeds", async () => {
  const bundle = await build({
    stdin: {
      contents: `
        import React from "react";
        import { createRoot } from "react-dom/client";
        import { useCashCheckoutForm } from "./src/features/checkout/hooks/use-cash-checkout-form";
        const root = createRoot(document.getElementById("app"));
        function Checkout() {
          window.checkout = useCashCheckoutForm();
          return <div>{window.checkout.order ? "success" : "checkout"}</div>;
        }
        window.renderCart = (cartId, isSaving = false) => {
          window.cart = { cartId, ready: true, isSaving };
          root.render(<Checkout />);
        };
        window.renderCart("cart-a");
      `,
      resolveDir: root,
      loader: "tsx",
    },
    bundle: true,
    write: false,
    platform: "browser",
    jsx: "automatic",
    plugins: [
      {
        name: "checkout-fixtures",
        setup(builder) {
          const fixtures = new Map([
            ["@/features/cart", "export const useCart = () => window.cart;"],
            [
              "@/lib",
              "export const apiQuery = { useMutation: () => ({ mutateAsync: async () => ({ data: { _id: 'order-a' } }) }) };",
            ],
            [
              "@tanstack/react-query",
              "export const useQueryClient = () => ({ invalidateQueries: async () => {} });",
            ],
            [
              "next-auth/react",
              "export const useSession = () => ({ data: { user: { id: 'user-a' } } });",
            ],
            ["next-intl", "export const useTranslations = () => key => key;"],
            [
              "./use-checkout-addresses",
              "export const useCheckoutAddresses = () => ({ form: { handleSubmit: submit => () => submit({ address: '123 Nile Street' }) }, chooseAddress: () => {}, savedAddresses: [], selectedAddressId: '' });",
            ],
          ]);
          builder.onResolve(
            {
              filter:
                /^(?:@\/features\/cart|@\/lib|@tanstack\/react-query|next-auth\/react|next-intl|\.\/use-checkout-addresses)$/,
            },
            ({ path }) => ({ path, namespace: "fixture" }),
          );
          builder.onLoad(
            { filter: /.*/, namespace: "fixture" },
            ({ path }) => ({ contents: fixtures.get(path), loader: "js" }),
          );
        },
      },
    ],
  });
  const browser = await chromium.launch(
    process.platform === "win32" ? { channel: "msedge" } : {},
  );
  try {
    const page = await browser.newPage();
    await page.route("http://checkout.test/**", (route) =>
      route.fulfill({ contentType: "text/html", body: '<div id="app"></div>' }),
    );
    await page.goto("http://checkout.test/");
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    await page.getByText("checkout", { exact: true }).waitFor();
    await page.evaluate(() => window.renderCart("cart-a", true));
    await page.waitForFunction(() => window.checkout.cart.isSaving);
    await page.evaluate(() => window.checkout.onSubmit({}));
    assert.equal(
      await page.getByText("checkout", { exact: true }).count(),
      1,
      "checkout waits for queued cart writes",
    );
    await page.evaluate(() => window.renderCart("cart-a", false));
    await page.waitForFunction(() => !window.checkout.cart.isSaving);
    await page.evaluate(() => window.checkout.onSubmit({}));
    await page.getByText("success", { exact: true }).waitFor();
    await page.evaluate(() => window.renderCart(null));
    await page.getByText("success", { exact: true }).waitFor();
    await page.evaluate(() => window.renderCart("cart-b"));
    await page
      .getByText("checkout", { exact: true })
      .waitFor({ timeout: 1000 });
    assert.equal(await page.getByText("success", { exact: true }).count(), 0);
  } finally {
    await browser.close();
  }
});
