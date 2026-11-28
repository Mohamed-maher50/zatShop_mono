import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../", import.meta.url));

test("wishlist observers and address book update before server confirmation and roll back failures", async () => {
  const bundle = await build({
    absWorkingDir: root,
    stdin: {
      resolveDir: root,
      loader: "tsx",
      contents: `
      import React from "react";
      import { createRoot } from "react-dom/client";
      import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
      import { useWishlist } from "./src/features/wishlist/hooks/use-wishlist";
      import { useAddressBookForm } from "./src/features/account/hooks/use-address-book-form";
      import { useContactsTable } from "./src/features/contacts/hooks/use-contacts-table";
      const client = new QueryClient({defaultOptions:{queries:{retry:false},mutations:{retry:false}}});
      window.userId = "user-a";
      window.saved = [];
      window.contacts = [{_id:"contact-a",name:"Customer",email:"test@example.com",subject:"order",message:"Question",status:"open"}];
      const locationA = "507f1f77bcf86cd799439011";
      const locationB = "507f1f77bcf86cd799439012";
      window.addresses = [locationA,locationB].map((_id,i)=>({_id,fullName:"Test Customer",address:"123 Nile Street",apartment:"",city:locationA,governorate:locationA,isDefault:i===0,phone:"01012345678"}));
      window.requests = [];
      window.request = (path,options) => new Promise((resolve,reject)=>{
        window.requests.push({path,options});
        window.finish = success => {
          if(!success) { reject(Error("network failure")); return; }
          if(path === "/wishlist") window.saved = [{_id:options.body.productId}];
          if(path === "/wishlist/{productId}") window.saved = [];
          if(path === "/contacts/{id}/toggle-status") window.contacts = window.contacts.map(contact=>({...contact,status:options.body.status}));
          if(path === "/addresses/{addressId}") {
            if(options.body) window.addresses = window.addresses.map(a=>({...a,isDefault:a._id===options.params.path.addressId}));
            else window.addresses = window.addresses.filter(a=>a._id!==options.params.path.addressId);
          }
          resolve({data:{status:"success"},response:{ok:true}});
        };
      });
      function App(){
        const first = useWishlist();
        const second = useWishlist();
        const addresses = useAddressBookForm([],[]);
        const contacts = useContactsTable({query:{page:1,limit:10},labels:{actions:"actions",email:"email",message:"message",name:"name",status:"status",subject:"subject",statuses:{open:"open",closed:"closed"},subjects:{product:"product",order:"order",feedback:"feedback",partnership:"partnership",other:"other"}}});
        window.hooks = {first, second, addresses, contacts};
        const Actions = contacts.columns.find(column=>column.id==="actions").cell;
        return <><div>{first.isLoading || addresses.loading ? "loading" : "ready"}</div>{contacts.rows.map(contact=><section key={contact._id}><span>{contact.status}</span><Actions row={{original:contact}} /></section>)}</>;
      }
      const appRoot = createRoot(document.getElementById("app"));
      window.render = () => appRoot.render(<QueryClientProvider client={client}><App /></QueryClientProvider>);
      window.render();
    `,
    },
    bundle: true,
    write: false,
    platform: "browser",
    jsx: "automatic",
    plugins: [
      {
        name: "shopping-fixtures",
        setup(builder) {
          const fixtures = new Map([
            [
              "next-auth/react",
              `export const useSession = () => ({status:"authenticated",data:{user:{id:window.userId}}});`,
            ],
            ["next-intl", `export const useTranslations = () => key => key;`],
            [
              "sonner",
              `export const toast = {error:()=>{},promise:promise=>{void promise.catch(()=>{});}};`,
            ],
            [
              "../hooks/use-dashboard-contact-form",
              `export const useDashboardContactForm = () => ({form:{reset:()=>{},formState:{}},onSubmit:event=>event.preventDefault()});`,
            ],
            [
              "@/components/ui",
              `
              import React from "react";
              export const Button = ({children,onClick,disabled,type,...props})=>React.createElement("button",{onClick,disabled,type,"aria-label":props["aria-label"]},children);
              export const FormField = ()=>null;
              ${["AlertDialog", "AlertDialogAction", "AlertDialogCancel", "AlertDialogContent", "AlertDialogDescription", "AlertDialogFooter", "AlertDialogHeader", "AlertDialogTitle", "Dialog", "DialogContent", "DialogDescription", "DialogFooter", "DialogHeader", "DialogTitle", "Form", "FormControl", "FormItem", "FormLabel", "FormMessage", "Input", "Select", "SelectContent", "SelectItem", "SelectTrigger", "SelectValue", "Textarea", "Badge"].map((name) => `export const ${name} = ({children})=>React.createElement(React.Fragment,null,children);`).join("\n")}
            `,
            ],
            [
              "@/lib",
              `
          import {useQuery,useMutation} from "@tanstack/react-query";
          export const apiClient = {
            GET:async()=>({data:{status:"success",data:window.saved},response:{ok:true}}),
            POST:(path,options)=>window.request(path,options),
            DELETE:(path,options)=>window.request(path,options),
          };
          export const apiQuery = {
            useQuery:(_method,path)=>useQuery({queryKey:["get",path],queryFn:async()=>({status:"success",data:path==="/contacts"?window.contacts:window.addresses})}),
            useMutation:(_method,path)=>useMutation({mutationFn:options=>window.request(path,options)}),
          };
        `,
            ],
          ]);
          builder.onResolve(
            {
              filter:
                /^(?:next-auth\/react|next-intl|sonner|@\/lib|@\/components\/ui|\.\.\/hooks\/use-dashboard-contact-form)$/,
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
    await page.route("http://shopping.test/**", (route) =>
      route.fulfill({ contentType: "text/html", body: '<div id="app"></div>' }),
    );
    await page.goto("http://shopping.test/");
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    await page.getByText("ready", { exact: true }).waitFor();
    const productId = "507f1f77bcf86cd799439013";
    await page.evaluate(
      (id) => window.hooks.first.toggleProduct(id),
      productId,
    );
    await page.waitForFunction(
      (id) =>
        window.hooks.second.isFavorite(id) && window.hooks.second.count === 1,
      productId,
    );
    await page.evaluate(
      (id) => window.hooks.second.toggleProduct(id),
      productId,
    );
    assert.equal(
      await page.evaluate(() => window.requests.length),
      1,
      "duplicate writes are blocked across observers",
    );
    await page.evaluate(() => window.finish(false));
    await page.waitForFunction(
      () => !window.hooks.first.isMutating && window.hooks.second.count === 0,
    );
    await page.evaluate(
      (id) => window.hooks.first.toggleProduct(id),
      productId,
    );
    await page.waitForFunction(() => window.requests.length === 2);
    await page.evaluate(() => window.finish(true));
    await page.waitForFunction(
      () => !window.hooks.first.isMutating && window.hooks.second.count === 1,
    );
    await page.evaluate(
      (id) => window.hooks.first.toggleProduct(id),
      productId,
    );
    await page.waitForFunction(
      () =>
        window.hooks.second.products.length === 0 &&
        window.hooks.second.count === 0,
    );
    await page.evaluate(() => window.finish(false));
    await page.waitForFunction(
      () =>
        !window.hooks.first.isMutating &&
        window.hooks.second.products.length === 1,
    );

    await page.evaluate(() => {
      void window.hooks.addresses.makeDefault("507f1f77bcf86cd799439012");
    });
    await page.waitForFunction(
      () => window.hooks.addresses.addresses[1].isDefault === true,
    );
    assert.equal(
      await page.evaluate(
        () =>
          window.hooks.addresses.addresses.filter((a) => a.isDefault).length,
      ),
      1,
    );
    await page.evaluate(() => window.finish(false));
    await page.waitForFunction(
      () =>
        !window.hooks.addresses.pending &&
        window.hooks.addresses.addresses[0].isDefault,
    );
    await page.evaluate(() => {
      void window.hooks.addresses.remove("507f1f77bcf86cd799439012");
    });
    await page.waitForFunction(
      () => window.hooks.addresses.addresses.length === 1,
    );
    await page.evaluate(() => window.finish(false));
    await page.waitForFunction(
      () =>
        !window.hooks.addresses.pending &&
        window.hooks.addresses.addresses.length === 2,
    );

    await page.getByRole("button", { name: "close", exact: true }).click();
    await page.waitForFunction(
      () => window.hooks.contacts.rows[0].status === "closed",
    );
    assert.equal(
      await page
        .getByRole("button", { name: "reopen", exact: true })
        .isDisabled(),
      true,
    );
    await page.evaluate(() => window.finish(false));
    await page.waitForFunction(
      () => window.hooks.contacts.rows[0].status === "open",
    );
    await page.getByRole("button", { name: "close", exact: true }).click();
    await page.waitForFunction(
      () => window.hooks.contacts.rows[0].status === "closed",
    );
    await page.evaluate(() => window.finish(true));
    await page.waitForFunction(
      () =>
        window.hooks.contacts.rows[0].status === "closed" &&
        !window.hooks.contacts.fetching,
    );

    await page.evaluate(
      (id) => window.hooks.first.toggleProduct(id),
      productId,
    );
    await page.waitForFunction(() => window.hooks.first.isMutating);
    await page.evaluate(() => {
      window.userId = "user-b";
      window.saved = [];
      window.render();
    });
    await page.waitForFunction(
      () =>
        !window.hooks.first.isLoading &&
        !window.hooks.first.isMutating &&
        window.hooks.first.count === 0,
    );
    await page.evaluate(() => window.finish(false));
    assert.equal(
      await page.evaluate(() => window.hooks.second.count),
      0,
      "old-user rollback cannot change the new user",
    );
  } finally {
    await browser.close();
  }
});
