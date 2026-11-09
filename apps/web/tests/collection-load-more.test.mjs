import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

const origin = process.env.STOREFRONT_URL;

test(
  "show more appends the next products page in the browser",
  { skip: !origin },
  async () => {
    const browser = await chromium.launch({
      ...(process.env.PLAYWRIGHT_CHANNEL
        ? { channel: process.env.PLAYWRIGHT_CHANNEL }
        : {}),
    });

    try {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
      });
      const browserProductRequests = [];
      page.on("request", (request) => {
        if (request.url().includes("/api/v1/products?")) {
          browserProductRequests.push(request.url());
        }
      });

      await page.goto(`${origin}/en`, { waitUntil: "networkidle" });
      const collection = page.locator("#featured");
      const cards = collection.locator("[data-slot='card']");
      const initialCount = await cards.count();
      assert.ok(initialCount > 0, "the first products page should render");
      assert.equal(
        browserProductRequests.length,
        0,
        "initial data should not refetch in the browser",
      );

      await collection.getByRole("button", { name: "Show more" }).click();
      await cards.nth(initialCount).waitFor();

      assert.ok(
        (await cards.count()) > initialCount,
        "new cards should be appended",
      );
      assert.equal(browserProductRequests.length, 1);
      assert.equal(
        new URL(browserProductRequests[0]).searchParams.get("page"),
        "2",
      );

      const newArrivals = page.locator("#new-arrivals");
      const arrivalCards = newArrivals.locator("[data-slot='card']");
      const initialArrivals = await arrivalCards.count();
      await newArrivals.getByRole("button", { name: "Show more" }).click();
      await arrivalCards.nth(initialArrivals).waitFor();

      assert.equal(
        new URL(browserProductRequests[1]).searchParams.get("page"),
        "3",
      );
      assert.equal(
        await newArrivals.getByRole("button", { name: "Show more" }).count(),
        0,
      );
    } finally {
      await browser.close();
    }
  },
);
