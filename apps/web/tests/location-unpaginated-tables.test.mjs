import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

async function loadQueryModule(feature) {
  const entry = fileURLToPath(
    new URL(
      `../src/features/${feature}/server/${feature}.queries.ts`,
      import.meta.url,
    ),
  );
  const bundle = await build({
    entryPoints: [entry],
    bundle: true,
    format: "esm",
    platform: "node",
    write: false,
    plugins: [
      {
        name: "location-server-fixtures",
        setup(builder) {
          builder.onResolve(
            { filter: /^(?:server-only|next\/cache|@\/lib)$/ },
            ({ path }) => ({ path, namespace: "fixture" }),
          );
          builder.onLoad(
            { filter: /.*/, namespace: "fixture" },
            ({ path }) => ({
              loader: "js",
              contents:
                path === "@/lib"
                  ? `export const apiClient = {
                    GET: async (route) => {
                      globalThis.locationRequests.push(route);
                      const records = globalThis.locationRecords[route];
                      return {
                        response: { ok: true, status: 200 },
                        data: {
                          data: records,
                          results: records.length,
                        },
                      };
                    },
                  };`
                  : path === "next/cache"
                    ? "export const cacheLife = () => {}; export const cacheTag = () => {};"
                    : "",
            }),
          );
        },
      },
    ],
  });
  const code = Buffer.from(bundle.outputFiles[0].text).toString("base64");
  return import(`data:text/javascript;base64,${code}`);
}

test("dashboard location lists load every record in one API request", async () => {
  globalThis.locationRequests = [];
  globalThis.locationRecords = {
    "/cities": Array.from({ length: 205 }, (_, index) => ({
      _id: String(index),
      government_id: "g1",
      name: `City ${index}`,
    })),
    "/governments": Array.from({ length: 205 }, (_, index) => ({
      _id: String(index),
      name: `Government ${index}`,
    })),
  };

  try {
    const cities = await loadQueryModule("cities");
    const governments = await loadQueryModule("governments");
    const [allCities, allGovernments] = await Promise.all([
      cities.getAllCities(),
      governments.getAllGovernments(),
    ]);

    assert.equal(allCities.length, 205);
    assert.equal(allGovernments.length, 205);
    assert.equal(allCities.at(-1)?.name, "City 204");
    assert.equal(allGovernments.at(-1)?.name, "Government 204");
    assert.deepEqual(globalThis.locationRequests.sort(), [
      "/cities",
      "/governments",
    ]);
  } finally {
    delete globalThis.locationRecords;
    delete globalThis.locationRequests;
  }
});
