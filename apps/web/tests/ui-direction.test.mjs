import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { build } from "esbuild";
import postcss from "postcss";
import tailwindcss from "@tailwindcss/postcss";
import { chromium } from "playwright";

const webRoot = fileURLToPath(new URL("../", import.meta.url));
let browser;
let server;
let origin;

before(async () => {
  const bundle = await build({
    absWorkingDir: webRoot,
    entryPoints: ["tests/fixtures/ui-direction.tsx"],
    bundle: true,
    write: false,
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"development"' },
  });
  const cssFile = new URL("../src/app/globals.css", import.meta.url);
  const css = await postcss([tailwindcss({ base: webRoot })]).process(
    await readFile(cssFile, "utf8"),
    { from: fileURLToPath(cssFile) },
  );
  server = createServer((request, response) => {
    if (request.url === "/fixture.js") {
      response.setHeader("Content-Type", "text/javascript");
      response.end(bundle.outputFiles[0].contents);
    } else if (request.url === "/fixture.css") {
      response.setHeader("Content-Type", "text/css");
      response.end(css.css);
    } else {
      response.setHeader("Content-Type", "text/html; charset=utf-8");
      // Portals must follow React direction even when the document is LTR.
      response.end(
        '<!doctype html><html dir="ltr"><head><link rel="stylesheet" href="/fixture.css"></head><body><div id="root"></div><script src="/fixture.js"></script></body></html>',
      );
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({
    ...(process.env.PLAYWRIGHT_CHANNEL
      ? { channel: process.env.PLAYWRIGHT_CHANNEL }
      : {}),
  });
});

after(async () => {
  await browser?.close();
  if (server) await new Promise((resolve) => server.close(resolve));
});

async function fixture(component, direction, width = 900) {
  const page = await browser.newPage({ viewport: { width, height: 700 } });
  await page.goto(`${origin}/?component=${component}&dir=${direction}`);
  await page.locator("main").waitFor();
  return page;
}

async function styles(locator) {
  return locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return { direction: style.direction, textAlign: style.textAlign };
  });
}

for (const direction of ["ltr", "rtl"]) {
  test(`${direction}: primitives share direction and horizontal keyboard navigation`, async () => {
    const page = await fixture("controls", direction);
    try {
      assert.equal(
        await page.getByRole("combobox").getAttribute("dir"),
        direction,
      );
      assert.equal(
        (await styles(page.getByRole("tablist"))).direction,
        direction,
      );
      const first = page.getByRole("tab", { name: "First", exact: true });
      await first.focus();
      await first.press(direction === "rtl" ? "ArrowLeft" : "ArrowRight");
      assert.equal(
        await page
          .getByRole("tab", { name: "Second", exact: true })
          .getAttribute("aria-selected"),
        "true",
      );
      const slider = page.getByRole("slider");
      await slider.focus();
      await slider.press(direction === "rtl" ? "ArrowLeft" : "ArrowRight");
      assert.equal(await slider.getAttribute("aria-valuenow"), "26");
      await page.getByRole("combobox").click();
      assert.equal(
        (await styles(page.getByRole("listbox"))).direction,
        direction,
      );
      const option = page.getByRole("option", { name: "First", exact: true });
      const indicator = await option.locator("span").first().boundingBox();
      const box = await option.boundingBox();
      assert.ok(
        direction === "rtl"
          ? indicator.x < box.x + box.width / 2
          : indicator.x > box.x + box.width / 2,
      );
    } finally {
      await page.close();
    }
  });

  test(`${direction}: switch stays in its track, mirrors movement, and retains overrides`, async () => {
    const page = await fixture("switch", direction);
    try {
      const control = page.getByRole("switch", {
        name: "Enabled",
        exact: true,
      });
      const track = await control.boundingBox();
      const thumb = control.locator('[data-slot="switch-thumb"]');
      const unchecked = await thumb.boundingBox();
      await control.click();
      await page.waitForFunction(
        () =>
          document
            .querySelector('[aria-label="Enabled"]')
            .getAttribute("aria-checked") === "true",
      );
      // Wait for the actual transition to settle, including reduced CI frame rates.
      await control.evaluate(async (element) => {
        await Promise.all(
          element
            .querySelector("span")
            .getAnimations()
            .map((animation) => animation.finished),
        );
      });
      const checked = await thumb.boundingBox();
      assert.ok(
        direction === "rtl" ? checked.x < unchecked.x : checked.x > unchecked.x,
      );
      for (const box of [unchecked, checked]) {
        assert.ok(
          box.x >= track.x && box.x + box.width <= track.x + track.width,
        );
      }
      assert.equal(
        (
          await styles(
            page.getByRole("switch", { name: "Explicit LTR", exact: true }),
          )
        ).direction,
        "ltr",
      );
      assert.equal(
        await page
          .getByRole("switch", { name: "Disabled", exact: true })
          .isDisabled(),
        true,
      );
      await control.press("Space");
      assert.equal(await control.getAttribute("aria-checked"), "false");
    } finally {
      await page.close();
    }
  });

  for (const component of ["dialog", "alert", "sheet"]) {
    for (const width of [375, 900]) {
      test(`${direction}: ${component} portal and header at ${width}px`, async () => {
        const page = await fixture(component, direction, width);
        try {
          const content = page.getByRole(
            component === "alert" ? "alertdialog" : "dialog",
          );
          await content.waitFor();
          assert.equal((await styles(content)).direction, direction);
          const bounds = await content.boundingBox();
          if (component === "sheet") {
            assert.ok(
              Math.abs(bounds.x + bounds.width - width) < 1,
              "side=right remains physically right in both directions",
            );
          } else {
            assert.ok(
              Math.abs(bounds.x + bounds.width / 2 - width / 2) < 1,
              "dialog stays centered in both directions",
            );
          }
          const header = content.locator(
            `[data-slot="${component === "alert" ? "alert-dialog" : component}-header"]`,
          );
          const alignment = (await styles(header)).textAlign;
          assert.equal(
            alignment,
            component !== "sheet" && width < 640 ? "center" : "start",
          );
          if (component !== "alert") {
            const close = await content
              .getByRole("button", { name: "Close", exact: true })
              .boundingBox();
            const box = await content.boundingBox();
            assert.ok(
              direction === "rtl"
                ? close.x < box.x + box.width / 2
                : close.x > box.x + box.width / 2,
            );
            await content.press("Escape");
            await content.waitFor({ state: "hidden" });
          }
        } finally {
          await page.close();
        }
      });
    }
  }

  test(`${direction}: menu indicators and submenus follow direction`, async () => {
    const page = await fixture("menu", direction);
    try {
      await page.getByRole("button", { name: "Menu", exact: true }).click();
      const selected = page.getByRole("menuitemcheckbox");
      const indicator = await selected.locator("span").first().boundingBox();
      const box = await selected.boundingBox();
      assert.ok(
        direction === "rtl"
          ? indicator.x > box.x + box.width / 2
          : indicator.x < box.x + box.width / 2,
      );
      const more = page.getByRole("menuitem", { name: "More", exact: true });
      assert.equal(
        await more
          .locator("svg")
          .evaluate((element) => getComputedStyle(element).rotate),
        direction === "rtl" ? "180deg" : "none",
      );
      await more.focus();
      await more.press(direction === "rtl" ? "ArrowLeft" : "ArrowRight");
      await page
        .getByRole("menuitem", { name: "Nested", exact: true })
        .waitFor();
    } finally {
      await page.close();
    }
  });
}

test("open portals respond to a locale direction change", async () => {
  const page = await fixture("popover", "rtl");
  try {
    const content = page.locator('[data-slot="popover-content"]');
    await content.waitFor();
    assert.equal((await styles(content)).direction, "rtl");
    // Non-modal portal allows changing locale without closing it.
    await page
      .locator("#change-direction")
      .evaluate((element) => element.click());
    await page.waitForFunction(
      () =>
        getComputedStyle(
          document.querySelector('[data-slot="popover-content"]'),
        ).direction === "ltr",
    );
  } finally {
    await page.close();
  }
});

test("portal direction can explicitly override the provider", async () => {
  const page = await fixture("popover-override", "rtl");
  try {
    const content = page.locator('[data-slot="popover-content"]');
    await content.waitFor();
    assert.equal((await styles(content)).direction, "ltr");
  } finally {
    await page.close();
  }
});
