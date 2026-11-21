import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const bundle = await build({
  entryPoints: [
    fileURLToPath(
      new URL(
        "../src/features/account/shared/location-label.ts",
        import.meta.url,
      ),
    ),
  ],
  bundle: true,
  format: "esm",
  platform: "node",
  write: false,
});
const { getSelectedLocationName } = await import(
  `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);

test("saved city label appears when its governorate's city list loads", () => {
  const cityId = "507f1f77bcf86cd799439011";
  assert.equal(getSelectedLocationName(cityId, undefined), undefined);
  assert.equal(
    getSelectedLocationName(cityId, [{ _id: cityId, name: "Cairo" }]),
    "Cairo",
  );
});
