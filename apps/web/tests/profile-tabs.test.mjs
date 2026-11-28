import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../", import.meta.url));

test("profile tabs push URL history, restore selection and lazy load only the active panel", async () => {
  const section = (name, exportName) =>
    `import React,{useEffect} from "react";window.loaded.push("${name}");export function ${exportName}(){useEffect(()=>{void fetch("/section/${name}")},[]);return React.createElement("p",null,"${name} section");}`;
  const bundle = await build({
    stdin: {
      resolveDir: root,
      loader: "tsx",
      contents: `
      import React from "react";
      import {createRoot} from "react-dom/client";
      import {NuqsAdapter} from "nuqs/adapters/react";
      import {ProfileView} from "./src/features/account/views/profile-view";
      window.loaded=[];window.pushes=0;
      const push=window.history.pushState.bind(window.history);
      window.history.pushState=(...args)=>{window.pushes++;return push(...args)};
      createRoot(document.getElementById("app")).render(<NuqsAdapter><ProfileView cities={[]} governments={[]}/></NuqsAdapter>);
    `,
    },
    bundle: true,
    write: false,
    platform: "browser",
    jsx: "automatic",
    plugins: [
      {
        name: "profile-fixtures",
        setup(builder) {
          const fixtures = new Map([
            ["next-intl", `export const useTranslations=()=>key=>key;`],
            [
              "@/lib",
              `export const apiQuery={useQuery:()=>({isPending:false,isError:false,data:{data:{_id:"user-a",name:"Test User",email:"test@example.com"}}})};`,
            ],
            [
              "@/lib/navigation",
              `import React from "react";export const Link=({children,...props})=>React.createElement("a",props,children);`,
            ],
            [
              "@/features/wishlist",
              `export const useWishlist=()=>({products:[]});`,
            ],
            [
              "@/components",
              `import React from "react";${["Eyebrow", "PageContainer", "PageDescription", "PageHeader", "PageTitle", "Paragraph", "SectionTitle"].map((name) => `export const ${name}=({children})=>React.createElement("div",null,children);`).join("\n")}export const PageBreadcrumb=()=>null;`,
            ],
            [
              "@/components/ui/button",
              `import React from "react";export const Button=({children,asChild,...props})=>asChild?children:React.createElement("button",props,children);`,
            ],
            [
              "../components/profile-summary-card",
              `export const ProfileSummaryCard=()=>null;`,
            ],
            [
              "../components/profile-details-section",
              section("details", "ProfileDetailsSection"),
            ],
            ["../components/address-book", section("address", "AddressBook")],
            ["../components/user-orders", section("orders", "UserOrders")],
            [
              "../components/change-password-form",
              section("password", "ChangePasswordForm"),
            ],
          ]);
          builder.onResolve(
            {
              filter:
                /^(?:next-intl|@\/lib|@\/lib\/navigation|@\/features\/wishlist|@\/components|@\/components\/ui\/button|\.\.\/components\/(?:profile-summary-card|profile-details-section|address-book|user-orders|change-password-form))$/,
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
  try {
    const page = await browser.newPage();
    const requests = [];
    await page.route("http://profile.test/**", async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.startsWith("/section/")) {
        requests.push(url.pathname);
        await route.fulfill({ body: "ok" });
      } else
        await route.fulfill({
          contentType: "text/html",
          body: '<div id="app"></div>',
        });
    });
    const load = () =>
      page.addScriptTag({ content: bundle.outputFiles[0].text });
    const selected = (name) => page.getByRole("tab", { name, exact: true });
    await page.goto(
      "http://profile.test/ar/profile?campaign=a&tab=orders#account",
    );
    await load();
    await page.getByText("orders section", { exact: true }).waitFor();
    assert.deepEqual(await page.evaluate(() => window.loaded), ["orders"]);
    assert.equal(
      await selected("orders").getAttribute("aria-selected"),
      "true",
    );

    await selected("address").click();
    await page.waitForURL((url) => url.searchParams.get("tab") === "address");
    await page.getByText("address section", { exact: true }).waitFor();
    assert.deepEqual(await page.evaluate(() => window.loaded), [
      "orders",
      "address",
    ]);
    assert.equal(new URL(page.url()).searchParams.get("campaign"), "a");
    assert.equal(new URL(page.url()).hash, "#account");
    assert.equal(await page.evaluate(() => window.pushes), 1);

    await selected("passwordTab").click();
    await page.waitForURL((url) => url.searchParams.get("tab") === "password");
    await page.getByText("password section", { exact: true }).waitFor();
    await page.goBack();
    await page.getByText("address section", { exact: true }).waitFor();
    assert.equal(
      await selected("address").getAttribute("aria-selected"),
      "true",
    );
    await page.goForward();
    await page.getByText("password section", { exact: true }).waitFor();
    assert.equal(
      await selected("passwordTab").getAttribute("aria-selected"),
      "true",
    );

    await page.reload();
    await load();
    await page.getByText("password section", { exact: true }).waitFor();
    assert.deepEqual(await page.evaluate(() => window.loaded), ["password"]);
    assert.ok(
      !requests.includes("/section/details"),
      "unopened details form never loads",
    );
    await selected("personal details").click();
    await page.waitForURL((url) => url.searchParams.get("tab") === "details");
    await page.getByText("details section", { exact: true }).waitFor();
    await page.goto("http://profile.test/ar/profile?tab=unknown");
    await load();
    await page.getByText("details section", { exact: true }).waitFor();
    assert.equal(
      await selected("personal details").getAttribute("aria-selected"),
      "true",
    );
  } finally {
    await browser.close();
  }
});
