import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

const origin = process.env.STOREFRONT_URL;

test(
  "home page stays within the viewport in both directions",
  { skip: !origin },
  async () => {
    const browser = await chromium.launch({
      ...(process.env.PLAYWRIGHT_CHANNEL
        ? { channel: process.env.PLAYWRIGHT_CHANNEL }
        : {}),
    });

    try {
      for (const locale of ["en", "ar"]) {
        for (const width of [320, 390, 768, 1440]) {
          const page = await browser.newPage({
            viewport: { width, height: 900 },
          });
          await page.goto(`${origin}/${locale}`, { waitUntil: "networkidle" });
          await page.locator("#mugs [data-slot='carousel-content']").waitFor();

          const { viewport, documentWidth } = await page.evaluate(() => ({
            viewport: document.documentElement.clientWidth,
            documentWidth: document.documentElement.scrollWidth,
          }));
          assert.ok(
            documentWidth <= viewport,
            `${locale} at ${width}px overflows by ${documentWidth - viewport}px`,
          );
          await page.close();
        }
      }
    } finally {
      await browser.close();
    }
  },
);
