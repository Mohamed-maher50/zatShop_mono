import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../", import.meta.url));

test("home collections wait for proximity, paginate, retry and stay mounted", async () => {
  const bundle = await build({
    stdin: {
      resolveDir: root,
      loader: "tsx",
      contents: `
      import React from "react";
      import {createRoot} from "react-dom/client";
      import {QueryClient,QueryClientProvider} from "@tanstack/react-query";
      import {LazyHomeSection} from "./src/features/storefront/components/lazy-home-section";
      const client=new QueryClient({defaultOptions:{queries:{retry:false}}});
      const root=createRoot(document.getElementById("app"));
      window.mount=categorySlug=>root.render(<QueryClientProvider client={client}><div style={{height:2000}}>Hero</div><section id="collection"><LazyHomeSection kind="collection" title="Products" variant="grid" query={{categorySlug,limit:8}}/></section><div style={{height:2000}}/></QueryClientProvider>);
      window.mount("initial");
    `,
    },
    bundle: true,
    write: false,
    platform: "browser",
    jsx: "automatic",
    plugins: [
      {
        name: "lazy-section-fixtures",
        setup(builder) {
          const fixtures = new Map([
            [
              "next-intl",
              `export const useTranslations=()=>key=>key;export const useLocale=()=>"en";`,
            ],
            [
              "@/lib",
              `import {useInfiniteQuery} from "@tanstack/react-query";export const apiQuery={useInfiniteQuery:(_method,path,init,options)=>useInfiniteQuery({...options,queryKey:[path,init.params.query],queryFn:async({pageParam})=>{const response=await fetch("http://home.test/products/"+init.params.query.categorySlug+"?page="+pageParam);if(!response.ok)throw Error("network");return response.json();}})};`,
            ],
            [
              "@/features/products",
              `import React from "react";export const ProductCard=({name})=>React.createElement("article",null,name);`,
            ],
            [
              "@/components/ui",
              `import React from "react";export const Button=({children,...props})=>React.createElement("button",props,children);export const Skeleton=props=>React.createElement("div",{"data-slot":"skeleton",...props});`,
            ],
            [
              "@/components/ui/button",
              `export {Button} from "@/components/ui";`,
            ],
            [
              "@/components/ui/carousel",
              `import React from "react";export const Carousel=({children})=>React.createElement("div",null,children);export const CarouselContent=Carousel;export const CarouselItem=Carousel;export const CarouselNext=()=>null;export const CarouselPrevious=()=>null;`,
            ],
          ]);
          builder.onResolve(
            {
              filter:
                /^(?:next-intl|@\/lib|@\/features\/products|@\/components\/ui(?:\/button|\/carousel)?)$/,
            },
            ({ path }) => ({ path, namespace: "fixture" }),
          );
          builder.onLoad(
            { filter: /.*/, namespace: "fixture" },
            ({ path }) => ({
              contents: fixtures.get(path),
              loader: "js",
              resolveDir: root,
            }),
          );
        },
      },
    ],
  });
  const browser = await chromium.launch(
    process.platform === "win32" ? { channel: "msedge" } : {},
  );
  let fail = false;
  const requests = [];
  async function fixture(noObserver = false) {
    const page = await browser.newPage({
      viewport: { width: 1000, height: 600 },
    });
    if (noObserver)
      await page.addInitScript(() => {
        delete window.IntersectionObserver;
      });
    await page.route("http://home.test/**", async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.startsWith("/products/")) {
        requests.push(url.href);
        if (fail) {
          await route.fulfill({ status: 503, body: "unavailable" });
          return;
        }
        const pageNumber = Number(url.searchParams.get("page"));
        await route.fulfill({
          contentType: "application/json",
          body: JSON.stringify({
            data: [
              {
                _id: String(pageNumber),
                slug: "mug",
                title: `Product ${pageNumber}`,
                imageCover: { url: "/mug.jpg" },
                price: 100,
              },
            ],
            paginationResult: { nextPage: pageNumber === 1 ? 2 : undefined },
          }),
        });
      } else
        await route.fulfill({
          contentType: "text/html",
          body: '<style>[data-slot=skeleton]{height:100px}</style><div id="app"></div>',
        });
    });
    await page.goto("http://home.test/");
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    await page.getByRole("button", { name: "loadMore", exact: true }).waitFor();
    return page;
  }
  try {
    const page = await fixture();
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
    assert.equal(requests.length, 0, "no product request on initial render");
    await page.evaluate(() => scrollTo(0, 1250));
    await page.getByText("Product 1", { exact: true }).waitFor();
    assert.ok(
      (await page.locator("#collection").boundingBox()).y > 600,
      "loading starts before the section enters the viewport",
    );
    assert.equal(requests.length, 1);
    await page.getByRole("button", { name: "loadMore", exact: true }).click();
    await page.getByText("Product 2", { exact: true }).waitFor();
    assert.equal(requests.length, 2);
    await page.evaluate(() => scrollTo(0, 0));
    await page.locator("#collection").scrollIntoViewIfNeeded();
    assert.equal(await page.getByText("Product 2", { exact: true }).count(), 1);
    assert.equal(requests.length, 2, "scrolling back keeps mounted query data");
    fail = true;
    await page.evaluate(() => window.mount("failing"));
    await page.getByRole("alert").waitFor();
    fail = false;
    await page.getByRole("button", { name: "retry", exact: true }).click();
    await page.getByText("Product 1", { exact: true }).waitFor();
    await page.close();
    const before = requests.length;
    const fallback = await fixture(true);
    assert.equal(requests.length, before);
    await fallback
      .getByRole("button", { name: "loadMore", exact: true })
      .click();
    await fallback.getByText("Product 1", { exact: true }).waitFor();
    assert.equal(
      requests.length,
      before + 1,
      "manual loading works without IntersectionObserver",
    );
  } finally {
    await browser.close();
  }
});
