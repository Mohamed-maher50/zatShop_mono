import assert from "node:assert/strict";
import { before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const webRoot = fileURLToPath(new URL("../", import.meta.url));
const id = "507f1f77bcf86cd799439011";
const values = { name: "Cairo", code: "", shappingPrice: 5 };
let fixture;

before(async () => {
  const mocks = {
    "server-only": "",
    "next-auth":
      'import { state } from "fixture"; export const getServerSession = async () => state.session;',
    "next/cache":
      'import { state } from "fixture"; export const updateTag = (tag) => state.tags.push(tag);',
    "@/features/auth/server": "export const authOptions = {};",
    "@/lib": `
      import createClient from "openapi-fetch";
      import { state } from "fixture";
      export const apiClient = createClient({
        baseUrl: "https://api.example.test",
        fetch: async (request) => {
          state.requests.push(request);
          if (!state.status) throw new Error("Network failure");
          return new Response(null, { status: state.status });
        },
      });
    `,
    fixture:
      "export const state = { session: null, requests: [], tags: [], status: 0 };",
  };

  const { outputFiles } = await build({
    absWorkingDir: webRoot,
    stdin: {
      resolveDir: webRoot,
      contents: `
        export * from "./src/features/governments/server/dashboard-government.actions";
        export { state } from "fixture";
      `,
    },
    bundle: true,
    format: "esm",
    platform: "node",
    write: false,
    plugins: [
      {
        name: "government-action-dependencies",
        setup(builder) {
          builder.onResolve({ filter: /.*/ }, ({ path }) =>
            Object.hasOwn(mocks, path)
              ? { path, namespace: "fixture" }
              : undefined,
          );
          builder.onLoad(
            { filter: /.*/, namespace: "fixture" },
            ({ path }) => ({
              contents: mocks[path],
              resolveDir: webRoot,
            }),
          );
        },
      },
    ],
  });
  fixture = await import(
    `data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString("base64")}`
  );
});

test("government actions reject unauthorized, invalid, and failed writes", async () => {
  const {
    createGovernmentAction,
    deleteGovernmentAction,
    updateGovernmentAction,
    state,
  } = fixture;
  assert.deepEqual(await createGovernmentAction(values), {
    ok: false,
  });
  state.session = { accessToken: "test-token", user: { role: "user" } };
  assert.deepEqual(await deleteGovernmentAction(id), {
    ok: false,
  });
  state.session.user.role = "manager";
  assert.deepEqual(await deleteGovernmentAction("invalid"), {
    ok: false,
  });
  assert.deepEqual(
    await updateGovernmentAction(id, { ...values, shappingPrice: 0 }),
    { ok: false },
  );
  assert.equal(state.requests.length, 0);

  state.status = 401;
  assert.deepEqual(await createGovernmentAction(values), {
    ok: false,
  });
  state.status = 404;
  assert.deepEqual(await updateGovernmentAction(id, values), {
    ok: false,
  });
  state.status = 0;
  assert.deepEqual(await deleteGovernmentAction(id), {
    ok: false,
  });
  assert.deepEqual(state.tags, []);
});

test("government actions authorize each method and accept a bodyless delete response", async () => {
  const {
    createGovernmentAction,
    deleteGovernmentAction,
    updateGovernmentAction,
    state,
  } = fixture;
  state.session = { accessToken: "test-token", user: { role: "manager" } };
  state.requests = [];
  for (const [status, run] of [
    [201, () => createGovernmentAction({ name: "Cairo", shappingPrice: 5 })],
    [200, () => updateGovernmentAction(id, values)],
    [204, () => deleteGovernmentAction(id)],
  ]) {
    state.status = status;
    assert.deepEqual(await run(), { ok: true });
  }

  assert.deepEqual(
    state.requests.map((request) => [
      request.method,
      new URL(request.url).pathname,
    ]),
    [
      ["POST", "/governments"],
      ["PUT", `/governments/${id}`],
      ["DELETE", `/governments/${id}`],
    ],
  );
  for (const request of state.requests) {
    assert.equal(request.headers.get("Authorization"), "Bearer test-token");
  }
  assert.deepEqual(await state.requests[1].json(), {
    name: "Cairo",
    shappingPrice: 5,
  });
  assert.deepEqual(state.tags, [
    "dashboard:governments",
    "dashboard:governments",
    `dashboard:government:${id}`,
    "dashboard:governments",
    `dashboard:government:${id}`,
  ]);
});
