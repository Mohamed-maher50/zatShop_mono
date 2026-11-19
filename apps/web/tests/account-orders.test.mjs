import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../", import.meta.url));

test(
  "account orders fetch personal pages, retry failures, and isolate users",
  { timeout: 60_000 },
  async () => {
    const messages = JSON.parse(
      await readFile(
        new URL("../src/i18n/messages/en.json", import.meta.url),
        "utf8",
      ),
    );
    const bundle = await build({
      stdin: {
        contents: `
        import React from 'react';
        import {createRoot} from 'react-dom/client';
        import {QueryClient, QueryClientProvider, keepPreviousData} from '@tanstack/react-query';
        import {NextIntlClientProvider} from 'next-intl';
        import {UserOrders} from './src/features/account/components/user-orders';
        const client = new QueryClient({defaultOptions:{queries:{retry:false, placeholderData:keepPreviousData}}});
        const root = createRoot(document.getElementById('app'));
        window.showUser = userId => root.render(
          <QueryClientProvider client={client}>
            <NextIntlClientProvider locale="en" timeZone="UTC" messages={${JSON.stringify(messages)}}>
              <UserOrders key={userId} userId={userId}/>
            </NextIntlClientProvider>
          </QueryClientProvider>
        );
        window.showUser('customer-a');
      `,
        resolveDir: root,
        loader: "tsx",
      },
      bundle: true,
      write: false,
      platform: "browser",
      jsx: "automatic",
      alias: { "@": `${root}src` },
      plugins: [
        {
          name: "test-transport",
          setup(builder) {
            builder.onResolve(
              { filter: /^(\.\/api\.lib|@\/lib\/navigation|next\/image)$/ },
              ({ path }) => ({ path, namespace: "fixture" }),
            );
            builder.onLoad(
              { filter: /.*/, namespace: "fixture" },
              ({ path }) => ({
                resolveDir: root,
                loader: "jsx",
                contents:
                  path === "./api.lib"
                    ? `import createClient from 'openapi-fetch'; export const apiClient = createClient({baseUrl:location.origin});`
                    : path === "next/image"
                      ? `import React from 'react'; export default function Image({fill, ...props}) {return <img {...props}/>}`
                      : `import React from 'react'; export function Link(props) {return <a {...props}/>}`,
              }),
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
      const requests = [];
      let fail = false;
      let release;
      let requestReceived;
      const receivingSecondUser = new Promise((resolve) => {
        requestReceived = resolve;
      });
      await page.route("http://orders.test/**", async (route) => {
        const url = new URL(route.request().url());
        if (url.pathname !== "/orders") {
          return route.fulfill({
            contentType: "text/html",
            body: '<div id="app"></div>',
          });
        }
        requests.push(Object.fromEntries(url.searchParams));
        if (url.searchParams.get("user") === "customer-b") {
          await new Promise((resolve) => {
            release = resolve;
            requestReceived();
          });
          return route.fulfill({
            json: {
              data: [],
              results: 0,
              paginationResult: { currentPage: 1, numberOfPages: 0 },
            },
          });
        }
        if (fail)
          return route.fulfill({
            status: 500,
            json: { message: "Unavailable" },
          });
        const currentPage = Number(url.searchParams.get("page"));
        return route.fulfill({
          json: {
            data: [
              {
                _id: `id-${currentPage}`,
                publicId: `ORDER-${currentPage}`,
                createdAt: "2026-11-19T10:00:00Z",
                user: "customer-a",
                cartItems: [
                  {
                    title: "Snapshot mug",
                    price: 120,
                    priceAfterDiscount: 100,
                    quantity: 2,
                  },
                ],
                isPaid: true,
                isDelivered: false,
                paymentMethodType: "card",
                taxPrice: 0,
                shippingPrice: 30,
                totalOrderPrice: 230,
                shippingAddress: {},
              },
            ],
            results: 11,
            paginationResult: {
              currentPage,
              numberOfPages: 2,
              ...(currentPage === 1 ? { nextPage: 2 } : { prevPage: 1 }),
            },
          },
        });
      });
      await page.goto("http://orders.test/");
      await page.addScriptTag({ content: bundle.outputFiles[0].text });
      await page
        .getByRole("heading", { name: "Order ORDER-1", exact: true })
        .waitFor();
      assert.deepEqual(requests[0], {
        user: "customer-a",
        page: "1",
        limit: "10",
        sort: "-createdAt",
      });
      await page.getByText("View order items", { exact: true }).click();
      assert.match(await page.locator("body").innerText(), /Snapshot mug/);
      assert.match(await page.locator("body").innerText(), /Paid/);
      assert.match(await page.locator("body").innerText(), /EGP\s*200/);
      assert.match(await page.locator("body").innerText(), /EGP\s*230/);
      fail = true;
      await page.getByRole("button", { name: "Next", exact: true }).click();
      await page.getByRole("alert").waitFor();
      assert.equal(
        await page.getByRole("heading", { name: /Order ORDER-/ }).count(),
        0,
      );
      fail = false;
      await page.getByRole("button", { name: "Retry", exact: true }).click();
      await page
        .getByRole("heading", { name: "Order ORDER-2", exact: true })
        .waitFor();
      assert.equal(requests.at(-1).page, "2");
      await page.evaluate(() => window.showUser("customer-b"));
      await page.getByRole("status").waitFor();
      assert.equal(
        await page.getByRole("heading", { name: /Order ORDER-/ }).count(),
        0,
      );
      await page.waitForFunction(() =>
        document.body.textContent.includes("Loading your orders"),
      );
      await receivingSecondUser;
      release();
      await page
        .getByText("You haven't placed any orders yet.", { exact: true })
        .waitFor();
      assert.equal(requests.at(-1).user, "customer-b");
      assert.equal(requests.at(-1).page, "1");
      assert.equal(await page.getByRole("alert").count(), 0);
    } finally {
      await browser.close();
    }
  },
);
