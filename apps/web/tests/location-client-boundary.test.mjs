import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const sourceRoot = fileURLToPath(new URL("../src/", import.meta.url));

async function clientFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const filename = path.join(directory, entry.name);
      if (entry.isDirectory()) return clientFiles(filename);
      if (!/\.tsx?$/.test(entry.name)) return [];
      const source = await readFile(filename, "utf8");
      return /^\s*["']use client["'];?/.test(source)
        ? [{ filename, source }]
        : [];
    }),
  );
  return nested.flat();
}

test("location lists are not fetched from client components", async () => {
  const files = await clientFiles(sourceRoot);
  const offenders = files
    .filter(({ source }) =>
      /(?:useQuery|\.GET)\(\s*["']get["']\s*,\s*["']\/(?:cities|governments)["']|\.GET\(\s*["']\/(?:cities|governments)["']/.test(
        source,
      ),
    )
    .map(({ filename }) => path.relative(sourceRoot, filename));
  assert.deepEqual(offenders, []);
});

test("city choices are indexed by governorate without a request", async () => {
  const bundle = await build({
    entryPoints: [
      path.join(
        sourceRoot,
        "features/cities/shared/group-cities-by-government.ts",
      ),
    ],
    bundle: true,
    format: "esm",
    platform: "node",
    write: false,
  });
  const code = Buffer.from(bundle.outputFiles[0].text).toString("base64");
  const { groupCitiesByGovernment } = await import(
    `data:text/javascript;base64,${code}`
  );
  const cities = Array.from({ length: 205 }, (_, index) => ({
    _id: String(index),
    governmentId: index % 2 === 0 ? "g1" : "g2",
    name: `City ${index}`,
  }));

  const groups = groupCitiesByGovernment(cities);
  assert.equal(groups.get("g1")?.length, 103);
  assert.equal(groups.get("g2")?.length, 102);
  assert.equal(groups.get("missing"), undefined);
  assert.equal(groups.get("g1")?.at(-1)?.name, "City 204");
});
