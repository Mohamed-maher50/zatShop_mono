import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { build } from "esbuild";

const bundle = await build({
  entryPoints: [
    fileURLToPath(
      new URL(
        "../src/features/shopping/schemas/shopping.schema.ts",
        import.meta.url,
      ),
    ),
  ],
  bundle: true,
  format: "esm",
  platform: "node",
  write: false,
});
const { cartProductSchema, shoppingSchema } = await import(
  `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);

const product = {
  id: "product-1",
  name: "Product",
  price: 100,
};

test("cart accepts backend-hosted product images", () => {
  assert.equal(
    cartProductSchema.safeParse({
      ...product,
      imageSrc: "http://localhost:8000/products/product-1.jpeg",
    }).success,
    true,
  );
});

test("cart accepts local images and rejects unsafe protocols", () => {
  assert.equal(
    cartProductSchema.safeParse({
      ...product,
      imageSrc: "/categories/home-tools.png",
    }).success,
    true,
  );
  assert.equal(
    cartProductSchema.safeParse({ ...product, imageSrc: "javascript:alert(1)" })
      .success,
    false,
  );
});

test("cart accepts a free product price from the product API", () => {
  assert.equal(
    cartProductSchema.safeParse({
      ...product,
      imageSrc: "/categories/home-tools.png",
      price: 0,
    }).success,
    true,
  );
});

test("existing browser cart survives removal of local favorites", () => {
  const result = shoppingSchema.parse({
    items: [
      { ...product, imageSrc: "/categories/home-tools.png", quantity: 1 },
    ],
    favorites: ["home-tools-1"],
  });
  assert.equal(result.items.length, 1);
  assert.equal("favorites" in result, false);
});
