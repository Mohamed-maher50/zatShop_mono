import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";

test("sign-in page passes configured Google availability before client requests", async () => {
  for (const enabled of [true, false]) {
    const mocks = {
      "@/features/auth": "export function SigninForm() {}",
      "@/features/auth/server": `export const authOptions = { providers: [{id: "credentials"}${enabled ? ', {id: "google"}' : ""}] };`,
      react: 'export const Suspense = "suspense";',
      "react/jsx-runtime":
        "export const jsx = (type, props) => ({type, props});",
    };
    const { outputFiles } = await build({
      entryPoints: ["src/app/[locale]/(public)/auth/signin/page.tsx"],
      bundle: true,
      format: "esm",
      platform: "node",
      jsx: "automatic",
      write: false,
      plugins: [
        {
          name: "signin-fixture",
          setup(builder) {
            builder.onResolve({ filter: /.*/ }, ({ path }) =>
              Object.hasOwn(mocks, path)
                ? { path, namespace: "fixture" }
                : undefined,
            );
            builder.onLoad(
              { filter: /.*/, namespace: "fixture" },
              ({ path }) => ({ contents: mocks[path] }),
            );
          },
        },
      ],
    });
    const { default: Page } = await import(
      `data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString("base64")}`
    );
    assert.equal(Page().props.children.props.googleAvailable, enabled);
  }
});
