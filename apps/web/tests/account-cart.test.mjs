import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../", import.meta.url));

test("account cart uses Query scopes for optimistic, debounced writes", async (t) => {
  const bundle = await build({
    stdin: {
      resolveDir: root,
      loader: "tsx",
      contents: `
      import React from "react";
      import {createRoot} from "react-dom/client";
      import {QueryClient,QueryClientProvider} from "@tanstack/react-query";
      import {useAccountCart} from "./src/features/cart/hooks/use-account-cart";
      window.product={id:"507f1f77bcf86cd799439011",name:"Mug",price:100,imageSrc:"/mug.jpg"};
      window.server=[{...window.product,quantity:1}];
      window.requests=[];window.waiting=[];window.errors=[];
      window.request=(method,path,options)=>new Promise((resolve,reject)=>{
        const request={method,path,options};window.requests.push(request);
        options.signal.addEventListener("abort",()=>reject(new DOMException("Aborted","AbortError")),{once:true});
        window.waiting.push(success=>{
          if(!success){reject(Error("network"));return;}
          if(options.signal.aborted)return;
          if(method==="post")window.server=[{...window.product,quantity:options.body.quantity}];
          else window.server=[];
          resolve({response:{ok:true}});
        });
      });
      const client=new QueryClient({defaultOptions:{queries:{retry:false},mutations:{retry:false}}});
      const root=createRoot(document.getElementById("app"));
      function App({userId}) {window.cart=useAccountCart(userId);return <div>{window.cart.query.isSuccess?"ready":"loading"}</div>;}
      window.render=userId=>root.render(<QueryClientProvider client={client}><React.StrictMode><App userId={userId}/></React.StrictMode></QueryClientProvider>);
      window.render("user-a");
    `,
    },
    bundle: true,
    write: false,
    platform: "browser",
    jsx: "automatic",
    plugins: [
      {
        name: "cart-fixtures",
        setup(builder) {
          const fixtures = new Map([
            ["next-intl", `export const useTranslations=()=>key=>key;`],
            [
              "sonner",
              `export const toast={error:message=>window.errors.push(message)};`,
            ],
            [
              "@/lib",
              `
          export const apiClient={
            GET:async()=>({response:{ok:true,status:200},data:{data:{_id:"cart-a",subtotal:window.server.reduce((sum,item)=>sum+item.price*item.quantity,0),items:window.server.map(item=>({product:item.id,title:item.name,image:item.imageSrc,price:item.price,quantity:item.quantity}))}}}),
            POST:(path,options)=>window.request("post",path,options),
            DELETE:(path,options)=>window.request("delete",path,options),
          };
        `,
            ],
          ]);
          builder.onResolve(
            { filter: /^(?:next-intl|sonner|@\/lib)$/ },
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
    await page.route("http://cart.test/**", (route) =>
      route.fulfill({ contentType: "text/html", body: '<div id="app"></div>' }),
    );
    await page.goto("http://cart.test/");
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    await page.getByText("ready", { exact: true }).waitFor();
    const settle = async (success) => {
      await page.evaluate((ok) => window.waiting.shift()(ok), success);
    };
    const idle = () => page.waitForFunction(() => !window.cart.isSaving);

    await t.test(
      "rapid quantities are optimistic and send only the final quantity",
      async () => {
        await page.evaluate(() => {
          for (const quantity of [2, 3, 4])
            window.cart.setQuantity(window.product, quantity);
        });
        await page.waitForFunction(
          () => window.cart.items[0].quantity === 4 && window.cart.isSaving,
        );
        assert.equal(await page.evaluate(() => window.requests.length), 0);
        await page.waitForFunction(() => window.requests.length === 1);
        assert.equal(
          await page.evaluate(() => window.requests[0].options.body.quantity),
          4,
        );
        await settle(true);
        await idle();
        assert.equal(
          await page.evaluate(() => window.cart.items[0].quantity),
          4,
        );
      },
    );

    await t.test(
      "Query scope serializes requests and an older response cannot hide a newer quantity",
      async () => {
        await page.evaluate(() => {
          void window.cart.saveItem(window.product, 2);
          void window.cart.saveItem(window.product, 5);
        });
        await page.waitForFunction(
          () =>
            window.cart.items[0].quantity === 5 && window.requests.length === 2,
        );
        await settle(true);
        await page.waitForFunction(() => window.requests.length === 3);
        assert.equal(
          await page.evaluate(() => window.cart.items[0].quantity),
          5,
        );
        await settle(true);
        await idle();
      },
    );

    await t.test(
      "debounced edits during an active write keep the latest quantity",
      async () => {
        const before = await page.evaluate(() => window.requests.length);
        await page.evaluate(() => {
          void window.cart.saveItem(window.product, 6);
          window.cart.setQuantity(window.product, 7);
          window.cart.setQuantity(window.product, 5);
        });
        await page.waitForFunction(() => window.cart.items[0].quantity === 5);
        await page.evaluate(
          () => new Promise((resolve) => setTimeout(resolve, 400)),
        );
        assert.equal(
          await page.evaluate(() => window.requests.length),
          before + 1,
        );
        await settle(true);
        await page.waitForFunction(
          (count) => window.requests.length === count + 2,
          before,
        );
        assert.equal(
          await page.evaluate(() => window.cart.items[0].quantity),
          5,
        );
        assert.equal(
          await page.evaluate(
            () => window.requests.at(-1).options.body.quantity,
          ),
          5,
        );
        await settle(true);
        await idle();
      },
    );

    await t.test("a failed removal restores the confirmed cart", async () => {
      await page.evaluate(() => window.cart.setQuantity(window.product, 0));
      await page.waitForFunction(
        () => window.cart.items.length === 0 && window.waiting.length === 1,
      );
      await settle(false);
      await idle();
      assert.equal(await page.evaluate(() => window.cart.items[0].quantity), 5);
    });

    await t.test("a failed clear rolls back and resolves false", async () => {
      await page.evaluate(() => {
        window.saved = undefined;
        void window.cart.clear().then((saved) => {
          window.saved = saved;
        });
      });
      await page.waitForFunction(
        () => window.cart.items.length === 0 && window.waiting.length === 1,
      );
      await settle(false);
      await idle();
      assert.equal(await page.evaluate(() => window.saved), false);
      assert.equal(await page.evaluate(() => window.cart.items[0].quantity), 5);
    });

    await t.test(
      "clear supersedes quantities still inside the debounce window",
      async () => {
        const before = await page.evaluate(() => window.requests.length);
        await page.evaluate(() => {
          window.cart.setQuantity(window.product, 9);
          void window.cart.clear();
        });
        await page.waitForFunction(() => window.waiting.length === 1);
        assert.equal(
          await page.evaluate(() => window.requests.length),
          before + 1,
        );
        assert.equal(
          await page.evaluate(() => window.requests.at(-1).path),
          "/cart",
        );
        assert.equal(
          await page.evaluate(() => window.requests.at(-1).method),
          "delete",
        );
        await settle(true);
        await idle();
        assert.equal(await page.evaluate(() => window.cart.items.length), 0);
      },
    );

    await t.test("switching users cancels delayed writes", async () => {
      const before = await page.evaluate(() => window.requests.length);
      await page.evaluate(() => {
        window.cart.setQuantity(window.product, 3);
        window.render("user-b");
      });
      await idle();
      await page.evaluate(
        () => new Promise((resolve) => setTimeout(resolve, 400)),
      );
      assert.equal(await page.evaluate(() => window.requests.length), before);
      assert.equal(await page.evaluate(() => window.cart.items.length), 0);
    });

    await t.test(
      "switching users aborts active writes and skips scoped queued writes",
      async () => {
        const before = await page.evaluate(() => window.requests.length);
        await page.evaluate(() => {
          void window.cart.saveItem(window.product, 1);
          void window.cart.saveItem(window.product, 2);
        });
        await page.waitForFunction(
          (count) => window.requests.length === count + 1,
          before,
        );
        await page.evaluate(() => window.render("user-c"));
        await idle();
        assert.equal(
          await page.evaluate(() => window.requests.length),
          before + 1,
        );
        assert.equal(await page.evaluate(() => window.cart.items.length), 0);
      },
    );
  } finally {
    await browser.close();
  }
});
