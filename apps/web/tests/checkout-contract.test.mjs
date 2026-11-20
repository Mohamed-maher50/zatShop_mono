import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { build } from "esbuild";

const bundle = await build({
  entryPoints: [
    fileURLToPath(
      new URL(
        "../src/features/checkout/shared/order-request.ts",
        import.meta.url,
      ),
    ),
  ],
  bundle: true,
  format: "esm",
  platform: "node",
  write: false,
});
const { toOrderAddress } = await import(
  `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);

test("checkout sends location IDs and only shipping fields", () => {
  assert.deepEqual(
    toOrderAddress({
      fullName: "Ahmed Hassan",
      phone: "01012345678",
      address: "123 Nile Street",
      apartment: "Apt 4",
      city: "507f1f77bcf86cd799439011",
      governorate: "507f1f77bcf86cd799439012",
      isDefault: false,
      id: "saved-address-id",
      label: "Home",
    }),
    {
      fullName: "Ahmed Hassan",
      phone: "01012345678",
      address: "123 Nile Street",
      apartment: "Apt 4",
      city: "507f1f77bcf86cd799439011",
      governorate: "507f1f77bcf86cd799439012",
      isDefault: false,
    },
  );
});
